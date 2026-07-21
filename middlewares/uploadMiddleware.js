const multer = require('multer');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed MIME types
const allowedMimeTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];

// Configure Multer Storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Sanitize original filename (remove spaces, special chars except dot and dash)
        const safeOriginalName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        
        // Generate a random PA ID string for uniqueness or use from body if available
        // We will generate a unique filename: pa_xxxx_filename.ext
        const uniqueSuffix = `pa_${Math.floor(Math.random() * 10000)}`;
        const finalName = `${uniqueSuffix}_${safeOriginalName}`;
        cb(null, finalName);
    }
});

// File Filter
const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`Unsupported file type. Only PDF, PNG, and JPEG are allowed. Rejected: ${file.originalname}`), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    },
    fileFilter: fileFilter
});

module.exports = upload;
