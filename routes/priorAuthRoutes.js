const express = require('express');
const { createPriorAuthRequest, getMedications, getProcedures, simulatePriorAuthStatus, uploadFile } = require('../controllers/priorAuthController');
const { validateRequest } = require('../validators/requestValidator');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

// Independent file upload route
router.post('/upload', (req, res, next) => {
    upload.single('file')(req, res, function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
}, uploadFile);

// Define route for prior auth requests
// Incorporates the request validation middleware and multer file upload
router.post('/requests', (req, res, next) => {
    upload.array('attachments')(req, res, function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
}, validateRequest, createPriorAuthRequest);

router.get('/medications', getMedications);
router.get('/procedures', getProcedures);
router.post('/simulate', simulatePriorAuthStatus);

module.exports = router;
