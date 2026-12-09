import mongoose from 'mongoose';
import { CATEGORIES, CONDITIONS, PRODUCT_STATUSES, MAX_IMAGES } from '../config/constants.js';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    // Cloudinary public_id, needed to delete the file later. Seed data has none.
    publicId: { type: String },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    // Reference only: seller details are populated at read time, never duplicated
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 3, maxlength: 100 },
    description: { type: String, required: [true, 'Description is required'], trim: true, minlength: 10, maxlength: 2000 },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'], max: 10000000 },
    category: { type: String, required: true, enum: { values: CATEGORIES, message: 'Invalid category' } },
    condition: { type: String, required: true, enum: { values: CONDITIONS, message: 'Invalid condition' } },
    images: {
      type: [imageSchema],
      validate: [(v) => v.length >= 1 && v.length <= MAX_IMAGES, `A listing needs 1 to ${MAX_IMAGES} images`],
    },
    college: { type: String, required: [true, 'College is required'], trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120 },
    status: { type: String, enum: PRODUCT_STATUSES, default: 'active' },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0, min: 0 },
    soldAt: Date,
  },
  { timestamps: true }
);

// Browse page: active listings, newest first, optionally narrowed by category
productSchema.index({ status: 1, createdAt: -1 });
productSchema.index({ status: 1, category: 1, createdAt: -1 });
// Price sorting and range filters
productSchema.index({ status: 1, price: 1 });
// Seller dashboard and seller profile
productSchema.index({ seller: 1, status: 1, createdAt: -1 });
// Featured strip on the homepage
productSchema.index({ isFeatured: 1, status: 1, createdAt: -1 });

export default mongoose.model('Product', productSchema);
