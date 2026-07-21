/**
 * Validates required attachments based on the ordered item.
 * @param {Object} item 
 * @param {Array} providedAttachments 
 * @returns {Array} List of validation errors (missing documents)
 */
const validateAttachments = (item, providedAttachments = []) => {
    const missingDocs = [];
    const lowerItemName = item.name.toLowerCase();

    const lowerAttachments = providedAttachments.map(a => a.toLowerCase());

    // Specific rules for attachments
    if (lowerItemName === 'semaglutide') {
        if (!lowerAttachments.some(a => a.includes('hba1c') || a.includes('a1c'))) missingDocs.push('Missing HbA1c report.');
        if (!lowerAttachments.some(a => a.includes('note'))) missingDocs.push('Missing physician note.');
    } else if (lowerItemName === 'mri brain') {
        if (!lowerAttachments.some(a => a.includes('imaging') || a.includes('referral') || a.includes('mri'))) {
            missingDocs.push('Missing prior imaging or referral document.');
        }
    }

    return missingDocs;
};

module.exports = { validateAttachments };
