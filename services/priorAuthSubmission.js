const { formatISO } = require('date-fns');

/**
 * Simulates submission to a payer.
 * Generates tracking and reference numbers.
 */
const submitToPayer = async (requestPayload) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
        payer_ref: `${requestPayload.payer.substring(0,2).toUpperCase()}-PA-${Math.floor(Math.random() * 100000)}`,
        submitted_at: formatISO(new Date()),
        tracking_number: `TRK-${Date.now()}`
    };
};

module.exports = { submitToPayer };
