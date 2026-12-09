import AppError from '../utils/AppError.js';
import { env } from '../config/env.js';

// Translate known library errors into AppErrors so every failure has the same JSON shape.
const normalizeError = (err) => {
  if (err instanceof AppError) return err;

  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }
  if (err.name === 'ValidationError' && err.errors) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new AppError('Validation failed', 400, details);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return new AppError(`A record with this ${field} already exists`, 409);
  }
  if (err.name === 'JsonWebTokenError') return new AppError('Invalid token. Please log in again.', 401);
  if (err.name === 'TokenExpiredError') return new AppError('Session expired. Please log in again.', 401);
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 5 MB)' : err.message;
    return new AppError(message, 400);
  }
  if (err.type === 'entity.parse.failed') return new AppError('Malformed JSON body', 400);
  if (err.type === 'entity.too.large') return new AppError('Request body too large', 413);

  return err;
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const error = normalizeError(err);
  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational === true;

  if (!isOperational) console.error('Unexpected error:', err);

  res.status(statusCode).json({
    success: false,
    // Never leak internals of unexpected errors in production
    message: isOperational || !env.isProd ? error.message : 'Something went wrong on our side',
    ...(error.details && { errors: error.details }),
    ...(!env.isProd && !isOperational && { stack: err.stack }),
  });
};

export default errorHandler;
