const logger = require('../utils/logger');

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
    logger.error('Unhandled Exception', err);
    
    const status = err.status || 500;
    const message = err.message || 'Internal server error processing prior auth.';
    
    res.status(status).json({
        error: message
    });
};

module.exports = errorHandler;
