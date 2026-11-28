const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config();

if (process.env.CLOUDINARY_URL) {
  cloudinary.config(process.env.CLOUDINARY_URL);
  cloudinary.config({ secure: true });
  console.log("Cloudinary configured using URL (Secure Mode)");
} else {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
  console.log("Cloudinary configured using keys (Secure Mode)");
}

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const extension = file.originalname.split('.').pop().toLowerCase();
    const baseName = file.originalname.replace(/\.[^.]*$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60);
    return {
      folder: 'rizqara',
      format: extension,
      resource_type: 'auto',
      public_id: `${Date.now()}-${baseName}`
    };
  }
});

// Images, PDFs and Word documents only, up to 5 MB each.
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'doc', 'docx'];
const ALLOWED_MIME = /^(image\/(jpeg|png|webp|gif)|application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/;

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = file.originalname.split('.').pop().toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(extension) && ALLOWED_MIME.test(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG, WebP, GIF, PDF, DOC and DOCX files are allowed'));
  }
});

module.exports = { cloudinary, upload };
