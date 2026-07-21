const insuranceRules = require('../config/insuranceRules');

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Finds a matching insurer + medication rule using case-insensitive lookup.
 * Returns { insurerEntry, medRule } or { insurerEntry: null, medRule: null }.
 */
const findRule = (payer, itemName, itemType = 'medication') => {
    const normalizedPayer = payer.trim().toLowerCase();
    const normalizedItem = itemName.trim().toLowerCase();

    // Find insurer (case-insensitive key match)
    const insurerKey = Object.keys(insuranceRules).find(
        k => k.toLowerCase() === normalizedPayer
    );
    if (!insurerKey) return { insurerEntry: null, medRule: null };

    const insurerEntry = insuranceRules[insurerKey];
    const category = itemType === 'procedure' ? 'procedures' : 'medications';
    const medRule = (insurerEntry[category] && insurerEntry[category][normalizedItem]) || null;
    return { insurerEntry, medRule };
};

/**
 * Payment calculation.
 * insurancePayment = round(cost × coveragePercentage / 100, 2)
 * patientPayment   = round(cost − insurancePayment, 2)
 */
const calculatePayments = (cost, coveragePercentage) => {
    const insurancePayment = Math.round(cost * coveragePercentage) / 100;
    const patientPayment = Math.round((cost - insurancePayment) * 100) / 100;
    return { insurancePayment, patientPayment };
};

/**
 * Builds a human-readable decision explanation string.
 */
const buildDecisionExplanation = (itemName, payerName, planName, covered, requiresPriorAuth, coveragePercentage, insurancePayment, patientPayment, reason, itemType, copay) => {
    const itemNoun = itemType === 'procedure' ? 'procedure' : 'medication';
    const paStatus = requiresPriorAuth 
        ? `required because ${reason || 'utilization review is needed'}` 
        : `not applicable because the ${itemNoun} is not covered`;

    if (!covered || coveragePercentage === 0) {
        return `${itemName} is not covered under the patient's ${planName} plan because it is a non-formulary ${itemNoun}. Insurance will not contribute toward the cost. The patient is responsible for the full amount of $${patientPayment}.`;
    }

    const paStatusCovered = requiresPriorAuth 
        ? `required because ${reason || 'utilization review is needed'}` 
        : `not required`;

    if (copay !== null && copay !== undefined) {
        return `${itemName} is covered under the patient's ${planName} plan. Insurance will pay $${insurancePayment}. The patient is responsible for the $${copay} copay. Prior Authorization is ${paStatusCovered}.`;
    } else {
        return `${itemName} is covered at ${coveragePercentage}%. Insurance will pay $${insurancePayment}. The patient will pay $${patientPayment}. Prior Authorization is ${paStatusCovered}.`;
    }
};

// ─── Service ─────────────────────────────────────────────────────────────────

/**
 * Insurance Coverage Service
 *
 * Determines coverage, PA requirement, payment split, and eligibility details
 * for a given payer + medication + cost combination.
 *
 * @param {string} payer          Insurance plan name (e.g. 'BCBS PPO')
 * @param {string} itemName       Item name    (e.g. 'Semaglutide' or 'MRI Brain')
 * @param {number} itemCost       Item cost in USD
 * @param {string} itemType       'medication' or 'procedure'
 * @param {string} memberId       Patient member ID (stored in response)
 * @returns {Object} Full coverage result
 */
const checkCoverage = (payer, itemName, itemCost, itemType = 'medication', memberId = '') => {
    const { insurerEntry, medRule } = findRule(payer, itemName, itemType);

    // ── Case 1: Insurer not found ─────────────────────────────────────────────
    if (!insurerEntry) {
        return {
            found: false, covered: false, requires_prior_auth: false,
            payer, plan_name: 'Unknown', member_status: 'Unknown', member_id: memberId,
            medication: itemName, formulary_status: 'Unknown',
            coverage_percentage: 0, insurance_payment: 0, patient_payment: itemCost,
            copay: null, coinsurance: null, deductible_remaining: 0,
            urgent_eligible: false,
            reason: `No coverage record found for payer: ${payer}.`,
            coverage_reason: `No coverage record found for payer: ${payer}.`,
            decision_explanation: `${itemName} coverage could not be verified. No matching insurance plan found for "${payer}".`
        };
    }

    const plan = insurerEntry.plan;

    // ── Case 2: Medication/Procedure rule not found for this insurer ──────────
    if (!medRule) {
        return {
            found: true, covered: false, requires_prior_auth: false,
            payer, plan_name: plan.planName, member_status: plan.memberStatus, member_id: memberId,
            medication: itemName, formulary_status: 'Not Listed',
            coverage_percentage: 0, insurance_payment: 0, patient_payment: itemCost,
            copay: null, coinsurance: null, deductible_remaining: plan.deductibleRemaining,
            urgent_eligible: false,
            reason: `${itemName} is not listed in the ${plan.planName} formulary.`,
            coverage_reason: `${itemName} is not listed in the ${plan.planName} formulary.`,
            decision_explanation: `${itemName} is not on the formulary for ${plan.planName}. The full cost of $${itemCost} is the patient's responsibility.`
        };
    }

    let insurancePayment, patientPayment, finalCopay, finalCoinsurance, finalCoveragePercentage;

    if (!medRule.covered || medRule.coveragePercentage === 0) {
        insurancePayment = 0;
        patientPayment = itemCost;
        finalCopay = null;
        finalCoinsurance = null;
        finalCoveragePercentage = 0;
    } else if (medRule.coveragePercentage === 100) {
        insurancePayment = itemCost;
        patientPayment = 0;
        finalCopay = null;
        finalCoinsurance = null;
        finalCoveragePercentage = 100;
    } else {
        if (medRule.copay !== null && medRule.copay > 0) {
            // Copay method
            finalCopay = Math.min(medRule.copay, itemCost);
            patientPayment = finalCopay;
            insurancePayment = Math.max(0, itemCost - patientPayment);
            finalCoinsurance = null;
            finalCoveragePercentage = (insurancePayment / itemCost) * 100;
        } else if (medRule.coinsurance !== null && medRule.coinsurance > 0) {
            // Coinsurance method
            finalCoinsurance = medRule.coinsurance;
            patientPayment = itemCost * (finalCoinsurance / 100);
            insurancePayment = Math.max(0, itemCost - patientPayment);
            finalCopay = null;
            finalCoveragePercentage = 100 - finalCoinsurance;
        } else {
            // Fallback (e.g. static coverage percentage provided with no copay or coinsurance)
            const cov = medRule.coveragePercentage || 0;
            insurancePayment = itemCost * (cov / 100);
            patientPayment = itemCost - insurancePayment;
            finalCopay = null;
            finalCoinsurance = null;
            finalCoveragePercentage = cov;
        }
    }

    const explanation = buildDecisionExplanation(
        itemName, payer, plan.planName,
        medRule.covered, medRule.requiresPriorAuth,
        Math.round(finalCoveragePercentage), insurancePayment, patientPayment, medRule.reason,
        itemType, finalCopay
    );

    return {
        found: true, covered: medRule.covered, requires_prior_auth: medRule.requiresPriorAuth,
        payer, plan_name: plan.planName, member_status: plan.memberStatus, member_id: memberId,
        medication: itemName, formulary_status: medRule.covered ? medRule.formularyStatus : 'Non-Formulary',
        coverage_percentage: Math.round(finalCoveragePercentage),
        insurance_payment: insurancePayment,
        patient_payment: patientPayment,
        copay: finalCopay,
        coinsurance: finalCoinsurance,
        deductible_remaining: plan.deductibleRemaining,
        urgent_eligible: medRule.urgentEligible,
        reason: medRule.reason,
        coverage_reason: medRule.reason,
        decision_explanation: explanation
    };
};

module.exports = { checkCoverage };
