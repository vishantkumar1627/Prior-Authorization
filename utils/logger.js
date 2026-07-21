/**
 * Simple logger utility for structured logging.
 */
const logger = {
    info: (message, meta = {}) => {
        console.log(JSON.stringify({ level: 'INFO', timestamp: new Date().toISOString(), message, ...meta }));
    },
    error: (message, error = {}, meta = {}) => {
        console.error(JSON.stringify({ level: 'ERROR', timestamp: new Date().toISOString(), message, error: error.message || error, ...meta }));
    },
    warn: (message, meta = {}) => {
        console.warn(JSON.stringify({ level: 'WARN', timestamp: new Date().toISOString(), message, ...meta }));
    }
};

module.exports = logger;
