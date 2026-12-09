import { body } from 'express-validator';

const phone = body('phone')
  .optional({ values: 'falsy' })
  .trim()
  .matches(/^\+?[0-9]{10,13}$/)
  .withMessage('Phone must be 10-13 digits');

export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8-72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number'),
  body('college').trim().isLength({ min: 2, max: 120 }).withMessage('College name is required'),
  phone,
];

export const loginRules = [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().notEmpty().withMessage('Password is required'),
];

export const updateProfileRules = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('college').optional().trim().isLength({ min: 2, max: 120 }).withMessage('College name is required'),
  phone,
];

export const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('New password must be 8-72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('New password must contain a letter')
    .matches(/[0-9]/)
    .withMessage('New password must contain a number'),
];
