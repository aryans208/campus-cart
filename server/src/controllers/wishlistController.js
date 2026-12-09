import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'seller', select: 'name college createdAt' },
  });
  // products deleted since being saved come back as null, so drop them
  const items = (wishlist?.products || []).filter(Boolean).reverse();
  res.json({ success: true, items });
});

// Lightweight list of ids so every product card can show a filled/empty heart
export const getWishlistIds = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).select('products').lean();
  res.json({ success: true, ids: (wishlist?.products || []).map(String) });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId).select('seller');
  if (!product) throw new AppError('Listing not found', 404);
  // $addToSet never inserts an existing id, so duplicates are impossible. upsert creates the doc on first save.
  await Wishlist.updateOne({ user: req.user._id }, { $addToSet: { products: product._id } }, { upsert: true });
  res.status(200).json({ success: true, message: 'Saved to wishlist' });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  await Wishlist.updateOne({ user: req.user._id }, { $pull: { products: req.params.productId } });
  res.json({ success: true, message: 'Removed from wishlist' });
});
