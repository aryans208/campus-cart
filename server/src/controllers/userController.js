import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';

// Public seller profile: only non-sensitive fields (no email, no phone)
export const getSellerProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('name college createdAt isActive');
  if (!user || !user.isActive) throw new AppError('Seller not found', 404);

  const counts = await Product.aggregate([
    { $match: { seller: new mongoose.Types.ObjectId(req.params.id) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c._id, c.count]));

  res.json({
    success: true,
    seller: {
      _id: user._id,
      name: user.name,
      college: user.college,
      memberSince: user.createdAt,
      stats: { active: byStatus.active || 0, sold: byStatus.sold || 0 },
    },
  });
});

// Listing history of a seller (active and sold)
export const getSellerProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { seller: req.params.id };
  if (['active', 'sold'].includes(req.query.status)) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('seller', 'name college').lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, items, pagination: buildPaginationMeta({ page, limit, total }) });
});
