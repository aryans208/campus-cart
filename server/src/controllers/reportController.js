import Report from '../models/Report.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';
import { REPORT_STATUSES } from '../config/constants.js';

export const createReport = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).select('seller');
  if (!product) throw new AppError('Listing not found', 404);
  if (product.seller.equals(req.user._id)) throw new AppError('You cannot report your own listing', 403);

  try {
    await Report.create({ product: product._id, reporter: req.user._id, reason: req.body.reason, details: req.body.details });
  } catch (err) {
    if (err.code === 11000) throw new AppError('You have already reported this listing', 409);
    throw err;
  }
  res.status(201).json({ success: true, message: 'Thanks, our team will review this listing.' });
});

// Admin only (route-level restrictTo)
export const listReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = REPORT_STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const [items, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('product', 'title status seller')
      .populate('reporter', 'name email')
      .lean(),
    Report.countDocuments(filter),
  ]);
  res.json({ success: true, items, pagination: buildPaginationMeta({ page, limit, total }) });
});

export const updateReport = asyncHandler(async (req, res) => {
  if (!REPORT_STATUSES.includes(req.body.status)) throw new AppError('Invalid status', 400);
  const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!report) throw new AppError('Report not found', 404);
  res.json({ success: true, report });
});
