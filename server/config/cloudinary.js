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

const ALLOWED_EXTENSIONS = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const extension = file.originalname.split('.').pop().toLowerCase();
    const isImage = file.mimetype.startsWith('image/');
    const baseName = file.originalname.replace(/\.[^.]*$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 60);
    return {
      folder: 'rizqara',
      format: isImage ? 'webp' : extension,
      resource_type: isImage ? 'image' : 'auto',
      ...(isImage && {
        transformation: {
          quality: req.user?.role === 'admin' ? 'auto:good' : 'auto:best',
          ...(['gif', 'webp', 'png'].includes(extension) && { flags: 'awebp' })
        }
      }),
      public_id: `${Date.now()}-${baseName}`
    };
  }
});

// Images, PDFs and Word documents only, up to 5 MB each.

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = file.originalname.split('.').pop().toLowerCase();
    if (ALLOWED_EXTENSIONS[extension] === file.mimetype) return cb(null, true);
    cb(new Error('Upload a JPG, PNG, WebP, GIF, AVIF, HEIC/HEIF, PDF, DOC or DOCX file'));
  }
});

module.exports = { cloudinary, upload };
