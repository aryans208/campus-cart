import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/token.js';

const extractToken = (req) => {
  const header = req.headers.authorization;
  return header && header.startsWith('Bearer ') ? header.slice(7) : null;
};

// Resolve the user from the token. The id always comes from the signed token, never from the request body.
const loadUser = async (token) => {
  const decoded = verifyToken(token);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new AppError('This account no longer exists', 401);
  if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw new AppError('Password was changed. Please log in again.', 401);
  }
  return user;
};

export const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) throw new AppError('Please log in to continue', 401);
  req.user = await loadUser(token);
  next();
});

// For public routes that behave differently for logged-in users (e.g. recommendations)
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = await loadUser(token);
    } catch {
      req.user = undefined; // a bad token on a public route is treated as "guest"
    }
  }
  next();
});

export const restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) return next(new AppError('You do not have permission to do this', 403));
    next();
  };
