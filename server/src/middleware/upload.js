import multer from 'multer';
import AppError from '../utils/AppError.js';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE, MAX_IMAGES } from '../config/constants.js';

// Files stay in memory and go straight to Cloudinary: nothing is written to Render's ephemeral disk
const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return cb(new AppError('Only JPG, PNG or WEBP images are allowed', 400));
    }
    cb(null, true);
  },
});

// The Content-Type header can be faked, so also check the real file signature (magic bytes)
const looksLikeImage = (buf) => {
  if (buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP';
  return jpeg || png || webp;
};

export const uploadImages = [
  uploader.array('images', MAX_IMAGES),
  (req, res, next) => {
    const bad = (req.files || []).find((f) => !looksLikeImage(f.buffer));
    if (bad) return next(new AppError(`"${bad.originalname}" is not a valid image file`, 400));
    next();
  },
];
