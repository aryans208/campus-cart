import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message },
  });

// Brute-force protection on login/register
export const authLimiter = make(15 * 60 * 1000, 20, 'Too many attempts. Please try again in 15 minutes.');
// General API safety net
export const apiLimiter = make(15 * 60 * 1000, 600, 'Too many requests. Please slow down.');
// Prevent upload/report spam
export const writeLimiter = make(60 * 60 * 1000, 60, 'Too many submissions. Please try again later.');
