/**
 * Validates incoming PA requests.
 * Ensures all required fields are present and have valid values.
 * Extended to include item.cost validation required by the
 * Insurance Coverage Validation workflow.
 */
const validateRequest = (req, res, next) => {
    // Parse stringified JSON fields if request is multipart/form-data
    ['items', 'diagnosis', 'item', 'attachments'].forEach(field => {
        if (typeof req.body[field] === 'string') {
            try {
                req.body[field] = JSON.parse(req.body[field]);
            } catch (e) {
                // Ignore parse errors, let validation handle it
            }
        }
    });

    if (req.body.is_urgent === 'true') req.body.is_urgent = true;
    if (req.body.is_urgent === 'false') req.body.is_urgent = false;

    const { patient_id, encounter_id, diagnosis, member_id, payer } = req.body;
    const errors = [];

    if (!patient_id)                          errors.push('Missing patient_id.');
    if (!encounter_id)                        errors.push('Missing encounter_id.');
    if (!payer)                               errors.push('Missing payer.');
    if (!member_id)                           errors.push('Missing member_id.');
    if (!diagnosis || !diagnosis.length)      errors.push('Missing diagnosis — provide at least one ICD-10 code.');

    // Backward compatibility: Convert single item to items array
    if (!req.body.items || !Array.isArray(req.body.items)) {
        req.isLegacy = true;
        if (req.body.item) {
            req.body.items = [req.body.item];
        } else if (req.body.itemType && req.body.itemName && req.body.itemCost) {
            req.body.items = [{
                type: req.body.itemType,
                name: req.body.itemName,
                cost: req.body.itemCost
            }];
        } else {
            req.body.items = [];
        }
    }

    if (req.body.items.length === 0) {
        errors.push('Missing items — provide at least one item.');
    }

    // Item-level validation
    req.body.items.forEach((item, index) => {
        if (!item || !item.name || !item.type) {
            errors.push(`Item at index ${index} is missing name or type.`);
        } else if (
            item.cost === undefined ||
            item.cost === null ||
            typeof item.cost !== 'number' ||
            !isFinite(item.cost) ||
            item.cost <= 0
        ) {
            errors.push(`Item '${item.name || index}' has missing or invalid cost — must be a positive number.`);
        }
    });

    if (errors.length > 0) {
        return res.status(400).json({
            error: 'Validation Error',
            messages: errors
        });
    }

    next();
};

module.exports = { validateRequest };
