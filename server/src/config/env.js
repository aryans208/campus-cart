import 'dotenv/config';

const isProd = process.env.NODE_ENV === 'production';

// Read a variable. In production a missing value stops the server at boot (fail fast).
// In development an optional fallback keeps the setup friction low.
export const required = (name, devFallback) => {
  const value = process.env[name];
  if (value) return value;
  if (!isProd && devFallback !== undefined) return devFallback;
  throw new Error(`Missing required environment variable: ${name}`);
};

const jwtSecret = required('JWT_SECRET', 'dev-only-insecure-secret-change-me');
if (isProd && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/campus-cart'),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  // 'mock' is for automated tests only and is ignored in production
  imageStorage: isProd ? 'cloudinary' : process.env.IMAGE_STORAGE || 'cloudinary',
};
