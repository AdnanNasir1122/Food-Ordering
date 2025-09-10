'use strict';

const path = require('path');
const fs = require('fs');
const router = require('express').Router();
const multer = require('multer');
const { authRequired, requireRoles } = require('../middleware/auth');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (_, __, cb) => cb(null, uploadDir),
    filename: (_, file, cb) => {
        const ext = path.extname(file.originalname);
        const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
        cb(null, name);
    },
});

const upload = multer({ storage });

// Owners and admins can upload images (e.g., logos)
router.post('/image', authRequired(), requireRoles(['owner', 'admin']), upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const publicUrl = `/uploads/${req.file.filename}`;
    res.status(201).json({ url: publicUrl, filename: req.file.filename });
});

module.exports = router;




