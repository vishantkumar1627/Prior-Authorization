const rulesConfig = require('../config/rules');

/**
 * Evaluates whether a prior authorization is required based on payer and item.
 * @param {string} payer 
 * @param {Object} item - { type: 'medication'|'procedure', name: string }
 * @returns {Object} { requires_pa, reason|message }
 */
const evaluateRules = (payer, item) => {
    const payerRules = rulesConfig.payers[payer];
    if (!payerRules) return rulesConfig.defaultRule;

    const itemTypeRules = payerRules[item.type + 's']; // 'medications' or 'procedures'
    if (!itemTypeRules) return rulesConfig.defaultRule;

    const specificRule = itemTypeRules[item.name.toLowerCase()];
    if (specificRule) {
        return {
            requires_pa: specificRule.requires_pa,
            ...(specificRule.requires_pa ? { reason: specificRule.reason } : { message: specificRule.reason })
        };
    }

    return rulesConfig.defaultRule;
};

module.exports = { evaluateRules };
