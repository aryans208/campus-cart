import { body, param, query } from 'express-validator';
import { CATEGORIES, CONDITIONS, REPORT_REASONS } from '../config/constants.js';

export const objectIdParam = (name = 'id') => param(name).isMongoId().withMessage('Invalid id');

const fields = (optional) => {
  const wrap = (chain) => (optional ? chain.optional() : chain);
  return [
    wrap(body('title')).trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3-100 characters'),
    wrap(body('description')).trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be 10-2000 characters'),
    wrap(body('price')).isFloat({ min: 0, max: 10000000 }).withMessage('Price must be a number between 0 and 10,000,000').toFloat(),
    wrap(body('category')).isIn(CATEGORIES).withMessage('Please choose a valid category'),
    wrap(body('condition')).isIn(CONDITIONS).withMessage('Please choose a valid condition'),
    wrap(body('college')).trim().isLength({ min: 2, max: 120 }).withMessage('College is required'),
    body('location').optional({ values: 'falsy' }).trim().isLength({ max: 120 }).withMessage('Location is too long'),
  ];
};

export const createProductRules = fields(false);
export const updateProductRules = fields(true);

export const statusRules = [body('status').isIn(['active', 'sold']).withMessage('Status must be active or sold')];

export const listQueryRules = [
  query('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice must be a positive number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('maxPrice must be a positive number'),
  query('sort').optional().isIn(['newest', 'price_asc', 'price_desc']).withMessage('Invalid sort option'),
  query('q').optional().isString().isLength({ max: 100 }).withMessage('Search text is too long'),
];

export const reportRules = [
  body('reason').isIn(REPORT_REASONS).withMessage('Please choose a reason'),
  body('details').optional({ values: 'falsy' }).trim().isLength({ max: 500 }).withMessage('Details must be under 500 characters'),
];
