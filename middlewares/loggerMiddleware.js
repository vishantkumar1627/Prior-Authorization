const logger = require('../utils/logger');

/**
 * Middleware to log incoming requests
 */
const requestLogger = (req, res, next) => {
    logger.info('Incoming request', { 
        method: req.method, 
        url: req.originalUrl,
        body: req.body
    });
    next();
};

module.exports = requestLogger;
