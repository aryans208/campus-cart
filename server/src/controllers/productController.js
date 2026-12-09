import Product from '../models/Product.js';
import User from '../models/User.js';
import Wishlist from '../models/Wishlist.js';
import Report from '../models/Report.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getPagination, buildPaginationMeta } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { uploadImages, deleteImages } from '../utils/imageStorage.js';
import { CONDITIONS, MAX_IMAGES } from '../config/constants.js';

// Only these seller fields are ever sent to the public. Email and phone are excluded on purpose.
const SELLER_FIELDS = 'name college createdAt';

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
};

const toList = (value) => {
  if (value === undefined || value === null || value === '') return [];
  if (Array.isArray(value)) return value.map(String);
  const str = String(value).trim();
  if (str.startsWith('[')) {
    try {
      return JSON.parse(str).map(String);
    } catch {
      return [];
    }
  }
  return str.split(',').map((s) => s.trim()).filter(Boolean);
};

// Turn query-string filters into a MongoDB filter. Everything runs in the database, not in the browser.
const buildFilter = (query) => {
  const filter = { status: 'active' };

  if (query.q) {
    const words = query.q.trim().split(/\s+/).filter(Boolean).slice(0, 6);
    // Every word must appear in the title or description (AND of ORs), so "casio calculator" narrows results
    if (words.length) {
      filter.$and = words.map((w) => {
        const re = new RegExp(escapeRegex(w), 'i');
        return { $or: [{ title: re }, { description: re }] };
      });
    }
  }
  if (query.category) filter.category = query.category;

  const conditions = toList(query.condition).filter((c) => CONDITIONS.includes(c));
  if (conditions.length) filter.condition = { $in: conditions };

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined && query.minPrice !== '') filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice !== undefined && query.maxPrice !== '') filter.price.$lte = Number(query.maxPrice);
    if (!Object.keys(filter.price).length) delete filter.price;
  }
  if (query.college) filter.college = new RegExp(`^${escapeRegex(query.college.trim())}$`, 'i');
  if (query.featured === 'true') filter.isFeatured = true;
  return filter;
};

const assertOwner = (product, user) => {
  // Ownership is decided from the DB record and the verified token, never from client-supplied ids
  if (!product.seller.equals(user._id)) throw new AppError('You can only modify your own listings', 403);
};

const findProductOr404 = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new AppError('Listing not found', 404);
  return product;
};

export const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = buildFilter(req.query);
  const sort = SORTS[req.query.sort] || SORTS.newest;

  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit).populate('seller', SELLER_FIELDS).lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, items, pagination: buildPaginationMeta({ page, limit, total }) });
});

export const searchSuggestions = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (q.length < 2) return res.json({ success: true, suggestions: [] });
  const items = await Product.find({ status: 'active', title: new RegExp(escapeRegex(q), 'i') })
    .sort({ views: -1, createdAt: -1 })
    .limit(6)
    .select('title category')
    .lean();
  res.json({ success: true, suggestions: items.map((p) => ({ _id: p._id, title: p.title, category: p.category })) });
});

export const getByIds = asyncHandler(async (req, res) => {
  const ids = toList(req.query.ids).filter((id) => /^[a-f\d]{24}$/i.test(id)).slice(0, 12);
  const found = await Product.find({ _id: { $in: ids } }).populate('seller', SELLER_FIELDS).lean();
  // keep the order the client asked for (most recently viewed first)
  const ordered = ids.map((id) => found.find((p) => String(p._id) === id)).filter(Boolean);
  res.json({ success: true, items: ordered });
});

export const getRecommended = asyncHandler(async (req, res) => {
  const base = { status: 'active' };
  let items = [];

  if (req.user) {
    base.seller = { $ne: req.user._id };
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products', 'category');
    const saved = wishlist?.products?.filter(Boolean) || [];
    const categories = [...new Set(saved.map((p) => p.category))];
    if (categories.length) {
      items = await Product.find({ ...base, category: { $in: categories }, _id: { $nin: saved.map((p) => p._id) } })
        .sort({ views: -1, createdAt: -1 })
        .limit(8)
        .populate('seller', SELLER_FIELDS)
        .lean();
    }
  }
  if (items.length < 8) {
    const have = items.map((p) => p._id);
    const filler = await Product.find({ ...base, _id: { $nin: have } })
      .sort({ views: -1, createdAt: -1 })
      .limit(8 - items.length)
      .populate('seller', SELLER_FIELDS)
      .lean();
    items = items.concat(filler);
  }
  res.json({ success: true, items });
});

export const getProduct = asyncHandler(async (req, res) => {
  const isOwner = async () => {
    if (!req.user) return false;
    const p = await Product.findById(req.params.id).select('seller').lean();
    return p ? String(p.seller) === String(req.user._id) : false;
  };
  // Owners viewing their own listing should not inflate the view counter
  const owner = await isOwner();
  const product = await Product.findByIdAndUpdate(req.params.id, owner ? {} : { $inc: { views: 1 } }, { new: true })
    .populate('seller', SELLER_FIELDS)
    .lean();
  if (!product) throw new AppError('Listing not found', 404);
  res.json({ success: true, product: { ...product, isOwner: owner } });
});

export const getRelated = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id);
  const base = { status: 'active', _id: { $ne: product._id } };
  let items = await Product.find({ ...base, category: product.category })
    .sort({ createdAt: -1 })
    .limit(4)
    .populate('seller', SELLER_FIELDS)
    .lean();
  if (items.length < 4) {
    const have = [product._id, ...items.map((p) => p._id)];
    const more = await Product.find({ status: 'active', _id: { $nin: have }, college: product.college })
      .sort({ createdAt: -1 })
      .limit(4 - items.length)
      .populate('seller', SELLER_FIELDS)
      .lean();
    items = items.concat(more);
  }
  res.json({ success: true, items });
});

export const createProduct = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (files.length < 1) throw new AppError('Please upload at least one image', 400);

  const images = await uploadImages(files);
  try {
    const { title, description, price, category, condition, college, location } = req.body;
    const product = await Product.create({
      seller: req.user._id, // from the verified token, not from the body
      title, description, price, category, condition, college, location,
      images,
    });
    res.status(201).json({ success: true, product });
  } catch (err) {
    await deleteImages(images.map((i) => i.publicId)); // no orphaned files if the DB write fails
    throw err;
  }
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id);
  assertOwner(product, req.user);

  const removeUrls = new Set(toList(req.body.removeImages));
  const kept = product.images.filter((img) => !removeUrls.has(img.url));
  const removed = product.images.filter((img) => removeUrls.has(img.url));
  const newFiles = req.files || [];

  if (kept.length + newFiles.length > MAX_IMAGES) throw new AppError(`A listing can have at most ${MAX_IMAGES} images`, 400);
  if (kept.length + newFiles.length < 1) throw new AppError('A listing needs at least one image', 400);

  const uploaded = newFiles.length ? await uploadImages(newFiles) : [];
  try {
    // Whitelist of editable fields prevents mass assignment (e.g. changing seller or isFeatured)
    for (const f of ['title', 'description', 'price', 'category', 'condition', 'college']) {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    }
    if (req.body.location !== undefined) product.location = req.body.location || undefined;
    product.images = [...kept, ...uploaded];
    await product.save();
  } catch (err) {
    await deleteImages(uploaded.map((i) => i.publicId));
    throw err;
  }
  await deleteImages(removed.map((i) => i.publicId));
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id);
  if (req.user.role !== 'admin') assertOwner(product, req.user);

  await Promise.all([
    Product.deleteOne({ _id: product._id }),
    Wishlist.updateMany({ products: product._id }, { $pull: { products: product._id } }),
    Report.deleteMany({ product: product._id }),
  ]);
  await deleteImages(product.images.map((i) => i.publicId));
  res.json({ success: true, message: 'Listing deleted' });
});

export const setStatus = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id);
  assertOwner(product, req.user);
  product.status = req.body.status;
  product.soldAt = req.body.status === 'sold' ? new Date() : undefined;
  await product.save();
  res.json({ success: true, product });
});

export const setFeatured = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id);
  product.isFeatured = Boolean(req.body.isFeatured);
  await product.save();
  res.json({ success: true, product });
});

// Dashboard: my listings plus real counts computed in the database
export const getMyProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 12, maxLimit: 50 });
  const filter = { seller: req.user._id };
  if (['active', 'sold'].includes(req.query.status)) filter.status = req.query.status;

  const [items, total, grouped] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
    Product.aggregate([
      { $match: { seller: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 }, views: { $sum: '$views' } } },
    ]),
  ]);
  const stat = (s) => grouped.find((g) => g._id === s)?.count || 0;
  const stats = {
    total: stat('active') + stat('sold'),
    active: stat('active'),
    sold: stat('sold'),
    views: grouped.reduce((sum, g) => sum + g.views, 0),
  };
  res.json({ success: true, items, stats, pagination: buildPaginationMeta({ page, limit, total }) });
});

// "Contact seller": contact details are revealed only to a logged-in buyer, for an active listing, never to the seller themself
export const getContact = asyncHandler(async (req, res) => {
  const product = await findProductOr404(req.params.id);
  if (product.seller.equals(req.user._id)) throw new AppError('This is your own listing', 403);
  if (product.status !== 'active') throw new AppError('This item has already been sold', 409);

  const seller = await User.findById(product.seller).select('name college email phone isActive');
  if (!seller || !seller.isActive) throw new AppError('Seller not available', 404);

  let whatsappUrl = null;
  if (seller.phone) {
    const digits = seller.phone.replace(/\D/g, '');
    const full = digits.length === 10 ? `91${digits}` : digits; // 10 digits = Indian number without country code
    const text = `Hi ${seller.name}, I'm interested in your listing "${product.title}" on Campus Cart.`;
    whatsappUrl = `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
  }
  res.json({
    success: true,
    contact: {
      sellerName: seller.name,
      college: seller.college,
      email: seller.email,
      emailSubject: `Interested in "${product.title}" on Campus Cart`,
      whatsappUrl,
    },
  });
});
