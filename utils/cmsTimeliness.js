const { addDays, addHours, formatISO } = require('date-fns');

/**
 * Calculates the CMS deadline for a prior authorization decision.
 * Standard Request: 7 calendar days
 * Urgent Request: 72 hours
 * @param {boolean} isUrgent - Flag indicating urgency
 * @returns {Object} { type, decision_due }
 */
const calculateCMSTimeliness = (isUrgent = false) => {
    const now = new Date();
    if (isUrgent) {
        return {
            type: 'urgent',
            decision_due: formatISO(addHours(now, 72))
        };
    }
    return {
        type: 'standard',
        decision_due: formatISO(addDays(now, 7), { representation: 'date' })
    };
};

module.exports = { calculateCMSTimeliness };
