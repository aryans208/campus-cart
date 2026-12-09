import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

// Runs after a validator chain; converts failures to our standard 400 response
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
  next(new AppError(errors[0].message, 400, errors));
};

export default validate;
