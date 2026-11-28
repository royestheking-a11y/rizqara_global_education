const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Students upload their documents; admins upload site images.
router.post('/', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const tooBig = err.code === 'LIMIT_FILE_SIZE';
      return res.status(400).json({ message: tooBig ? 'File is larger than 5 MB' : err.message });
    }
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    res.json({
      url: req.file.path,
      public_id: req.file.filename
    });
  });
});

router.post('/multiple', requireAdmin, (req, res) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) {
      const tooBig = err.code === 'LIMIT_FILE_SIZE';
      return res.status(400).json({ message: tooBig ? 'A file is larger than 5 MB' : err.message });
    }
    if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded' });

    res.json(req.files.map(file => ({ url: file.path, public_id: file.filename })));
  });
});

module.exports = router;
