const express = require('express');
const { createPriorAuthRequest, getMedications, getProcedures, simulatePriorAuthStatus } = require('../controllers/priorAuthController');
const { validateRequest } = require('../validators/requestValidator');

const router = express.Router();

// Define route for prior auth requests
// Incorporates the request validation middleware
router.post('/requests', validateRequest, createPriorAuthRequest);
router.get('/medications', getMedications);
router.get('/procedures', getProcedures);
router.post('/simulate', simulatePriorAuthStatus);

module.exports = router;
