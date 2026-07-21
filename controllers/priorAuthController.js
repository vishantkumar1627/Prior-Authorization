const { evaluateRules } = require('../services/rulesEngine');
const { generateClinicalJustification } = require('../services/aiSummarization');
const { submitToPayer } = require('../services/priorAuthSubmission');
const { generateTimeline, generateInitialTimeline, transitionTimeline } = require('../services/statusTracking');
const { calculateCMSTimeliness } = require('../utils/cmsTimeliness');
const { validateAttachments } = require('../validators/attachmentValidator');
const { checkCoverage } = require('../services/insuranceCoverageService');
const medicationDatabase = require('../config/medicationDatabase');
const procedureDatabase = require('../config/procedureDatabase');
const logger = require('../utils/logger');

/**
 * Handles the creation and submission of a Prior Authorization request.
 *
 * Workflow:
 *  0. Insurance Coverage Validation  ← NEW
 *  1. Check Rules Engine             (existing)
 *  2. Validate Attachments           (existing)
 *  3. Generate Clinical Justification(existing)
 *  4. CMS Timeliness Calculation     (existing)
 *  5. Simulate Payer Submission      (existing)
 *  6. Build & Return Response        (existing, now wrapped under prior_authorization)
 */
const createPriorAuthRequest = async (req, res, next) => {
    try {
        const { patient_id, encounter_id, items, diagnosis, payer, member_id, is_urgent } = req.body;
        const isLegacy = req.isLegacy;

        let attachmentsList = [];
        if (req.files && req.files.length > 0) {
            attachmentsList = req.files.map(file => ({
                filename: file.originalname,
                storedFilename: file.filename,
                size: file.size,
                mimeType: file.mimetype,
                status: 'Uploaded'
            }));
        } else if (req.body.attachments) {
            attachmentsList = Array.isArray(req.body.attachments) ? req.body.attachments : [req.body.attachments];
        }

        logger.info('Starting PA processing', { patient_id, itemCount: items?.length });

        const processedItems = [];
        let totalCost = 0;
        let totalInsurancePays = 0;
        let totalPatientPays = 0;
        let paRequiredCount = 0;
        let overallValidationFailed = false;

        for (let item of items) {
            // ── Validation: Item Database Check ────────────────────────────
            if (item.type === 'procedure') {
                const medKey = Object.keys(medicationDatabase).find(k => k.toLowerCase() === item.name.toLowerCase());
                if (medKey) {
                    return res.status(400).json({ error: `${medicationDatabase[medKey].displayName} is a medication and cannot be submitted as a procedure.` });
                }
            } else if (item.type === 'medication') {
                const procKey = Object.keys(procedureDatabase).find(k => k.toLowerCase() === item.name.toLowerCase());
                if (procKey) {
                    return res.status(400).json({ error: `${procedureDatabase[procKey].displayName} is a procedure and cannot be submitted as a medication.` });
                }
            }

            const targetDatabase = item.type === 'procedure' ? procedureDatabase : medicationDatabase;
            const itemKey = Object.keys(targetDatabase).find(k => k.toLowerCase() === item.name.toLowerCase());

            if (!itemKey) {
                logger.warn('Item not found in database', { item: item.name, type: item.type });
                return res.status(400).json({ error: `Item not found in canonical database.` });
            }

            const dbItem = targetDatabase[itemKey];
            const submittedPrice = parseFloat(item.cost);
            const databasePrice = dbItem.listPrice;

            item.cost = databasePrice;
            totalCost += databasePrice;

            const itemMetadata = {
                name: dbItem.displayName,
                type: item.type,
                database_price: databasePrice,
                submitted_price: submittedPrice,
                price_used_for_calculation: databasePrice
            };

            // ── Step 0: Insurance Coverage Validation ────────────────────────────
            logger.info('Checking insurance coverage', { payer, item: item.name });

            const coverage = checkCoverage(payer, item.name, item.cost, item.type, member_id);

            // ── Consistency Check: Reject impossible calculations ────────────────
            if (coverage.covered === false && coverage.insurance_payment > 0) {
                logger.error('Consistency Error: Not covered but insurance payment > 0', { item: item.name });
                return res.status(500).json({ error: `Internal Server Error: Invalid calculation for ${item.name}. Insurance pays > 0 but status is Not Covered.` });
            }
            if (coverage.covered === false && coverage.patient_payment !== item.cost) {
                logger.error('Consistency Error: Not covered but patient payment !== cost', { item: item.name });
                return res.status(500).json({ error: `Internal Server Error: Invalid calculation for ${item.name}. Patient pays must be 100% when Not Covered.` });
            }

            const insuranceValidation = {
                payer: coverage.payer || payer,
                plan_name: coverage.plan_name,
                member_status: coverage.member_status,
                member_id: coverage.member_id,
                medication: coverage.medication || item.name,
                formulary_status: coverage.formulary_status,
                covered: coverage.covered,
                requires_prior_auth: coverage.requires_prior_auth,
                coverage_percentage: coverage.coverage_percentage,
                insurance_payment: coverage.insurance_payment,
                patient_payment: coverage.patient_payment,
                copay: coverage.copay,
                coinsurance: coverage.coinsurance,
                deductible_remaining: coverage.deductible_remaining,
                urgent_eligible: coverage.urgent_eligible,
                coverage_reason: coverage.coverage_reason,
                decision_explanation: coverage.decision_explanation
            };

            totalInsurancePays += (coverage.insurance_payment || 0);
            totalPatientPays += (coverage.patient_payment || 0);

            if (!coverage.found || !coverage.covered) {
                processedItems.push({
                    medication: itemMetadata,
                    item: itemMetadata,
                    insurance_validation: insuranceValidation,
                    prior_authorization: null,
                    status: 'Denied'
                });
                continue;
            }

            if (!coverage.requires_prior_auth) {
                processedItems.push({
                    medication: itemMetadata,
                    item: itemMetadata,
                    insurance_validation: insuranceValidation,
                    prior_authorization: null,
                    status: 'Approved',
                    message: 'Item is covered and does not require Prior Authorization.'
                });
                continue;
            }

            // ── Medication is covered AND PA is required ───────────────────────────
            paRequiredCount++;

            // ── Step 1: Check Rules Engine ────────────────────────────────────────
            const ruleResult = evaluateRules(payer, item);
            if (!ruleResult.requires_pa) {
                processedItems.push({
                    medication: itemMetadata,
                    item: itemMetadata,
                    insurance_validation: insuranceValidation,
                    prior_authorization: null,
                    status: 'Approved',
                    requires_pa: false,
                    message: ruleResult.message || ruleResult.reason
                });
                paRequiredCount--;
                continue;
            }

            // ── Step 2: Validate Attachments & collect nudges ─────────────────────
            const attachmentNames = attachmentsList.map(a => typeof a === 'string' ? a : a.filename);
            const attachmentErrors = validateAttachments(item, attachmentNames);

            const nudges = [];
            const validationErrors = [...attachmentErrors];

            if (attachmentErrors.length > 0) {
                nudges.push(...attachmentErrors.map(err => `Upload ${err.replace('Missing ', '').replace('.', '')} before submission.`));
            }
            if (!diagnosis || diagnosis.length === 0) {
                validationErrors.push('Missing diagnosis code.');
                nudges.push('Add a diagnosis code before submission.');
            }

            if (validationErrors.length > 0) {
                processedItems.push({
                    medication: itemMetadata,
                    item: itemMetadata,
                    insurance_validation: insuranceValidation,
                    prior_authorization: null,
                    status: 'validation_failed',
                    validation_errors: validationErrors,
                    nudges: nudges
                });
                overallValidationFailed = true;
                continue;
            }

            // ── Step 3: AI Clinical Justification ─────────────────────────────────
            const clinicalData = {
                age: 54,
                gender: 'male',
                diagnosis: diagnosis || [],
                hba1c: '8.4%',
                medications: ['Metformin'],
                symptoms: 'uncontrolled'
            };
            const justification = await generateClinicalJustification({ patient_id }, clinicalData, item.name, item.type);

            if (justification.length < 50) {
                nudges.push('Clinical justification too short.');
            }

            // ── Step 4: CMS Timeliness ────────────────────────────────────────────
            const cmsTimeliness = calculateCMSTimeliness(is_urgent);

            // ── Step 5: Simulate Payer Submission ─────────────────────────────────
            const submissionResult = await submitToPayer(req.body);

            // ── Step 6: Build Timeline & Final Response ───────────────────────────
            const authRequestId = `pa_${Math.floor(Math.random() * 10000)}`;
            const timeline = generateInitialTimeline('Submitted', {
                submitted: submissionResult.submitted_at
            });

            const priorAuthorization = {
                auth_request_id: authRequestId,
                status: 'Submitted',
                requires_pa: true,
                clinical_justification: justification,
                ai_insights: {
                    confidence: 97,
                    sources: ['Patient History', 'Diagnosis Codes', 'Lab Results', 'Encounter Notes', 'Previous Medications']
                },
                attachments: attachmentsList,
                timeline,
                tracking: {
                    submitted_at: submissionResult.submitted_at,
                    payer_ref: submissionResult.payer_ref,
                    tracking_number: submissionResult.tracking_number
                },
                cms_timeliness: cmsTimeliness,
                nudges,
                validation_errors: attachmentErrors
            };

            processedItems.push({
                medication: itemMetadata,
                item: itemMetadata,
                insurance_validation: insuranceValidation,
                prior_authorization: priorAuthorization,
                status: 'Submitted'
            });
        }

        const summary = {
            total_cost: totalCost,
            total_insurance_pays: totalInsurancePays,
            total_patient_pays: totalPatientPays,
            total_items: items.length,
            total_pa_required: paRequiredCount,
            pa_required: `${paRequiredCount} of ${items.length} Items`
        };

        if (isLegacy) {
            const legacyRes = processedItems[0];
            if (legacyRes.status === 'validation_failed') {
                return res.status(400).json(legacyRes);
            }
            if (legacyRes.status === 'Denied' || legacyRes.status === 'Approved') {
                return res.status(200).json(legacyRes);
            }
            return res.status(201).json(legacyRes);
        }

        const status_code = overallValidationFailed ? 400 : 201;
        return res.status(status_code).json({
            items: processedItems,
            summary: summary
        });

    } catch (error) {
        next(error);
    }
};

const getMedications = async (req, res, next) => {
    try {
        return res.status(200).json(medicationDatabase);
    } catch (error) {
        next(error);
    }
};

const getProcedures = async (req, res, next) => {
    try {
        return res.status(200).json(procedureDatabase);
    } catch (error) {
        next(error);
    }
};

const simulatePriorAuthStatus = async (req, res, next) => {
    try {
        const { current_status, new_status, timeline } = req.body;
        
        // Basic Validation
        if (!timeline || !Array.isArray(timeline)) {
            return res.status(400).json({ error: 'Timeline array is required' });
        }
        if (current_status === 'Approved' || current_status === 'Denied') {
            return res.status(400).json({ error: `Cannot change status. Request is already ${current_status}.` });
        }
        if (new_status === 'Pending Review' && current_status !== 'Submitted') {
            return res.status(400).json({ error: 'Can only move to Pending Review from Submitted status.' });
        }

        const newTimeline = transitionTimeline(timeline, current_status, new_status);
        
        return res.status(200).json({
            status: new_status,
            timeline: newTimeline,
            last_updated: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
};

const uploadFile = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded or file type is not supported.' });
        }

        const fileData = {
            filename: req.file.originalname,
            storedFilename: req.file.filename,
            mimeType: req.file.mimetype,
            size: req.file.size,
            status: 'Uploaded',
            uploadedAt: new Date().toISOString()
        };

        return res.status(200).json({
            success: true,
            attachments: [fileData]
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createPriorAuthRequest, getMedications, getProcedures, simulatePriorAuthStatus, uploadFile };
