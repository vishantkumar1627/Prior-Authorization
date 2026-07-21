const express = require('express');
const cors = require('cors');
const priorAuthRoutes = require('./routes/priorAuthRoutes');
const errorHandler = require('./middlewares/errorHandler');
const requestLogger = require('./middlewares/loggerMiddleware');
const logger = require('./utils/logger');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Apply global middlewares
app.use(requestLogger);

// Mount API routes
app.use('/v1/prior-auth', priorAuthRoutes);

const fs = require('fs');

// Dev dashboard routes
app.use('/public', express.static(path.join(__dirname, 'public')));
app.get(['/dev', '/test-dashboard'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Uploads endpoint
app.get('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename);
    const filepath = path.join(__dirname, 'uploads', filename);
    if (fs.existsSync(filepath)) {
        res.sendFile(filepath);
    } else {
        res.status(404).send('File not found');
    }
});

app.delete('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename);
    const filepath = path.join(__dirname, 'uploads', filename);
    if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        res.status(200).send('File deleted successfully');
    } else {
        res.status(404).send('File not found');
    }
});

// Global Error Handler
app.use(errorHandler);

// Start the server
app.listen(port, () => {
    logger.info(`Prior Authorization AI Service running on port ${port}`);
    logger.info(`API Endpoint: POST http://localhost:${port}/v1/prior-auth/requests`);
});
