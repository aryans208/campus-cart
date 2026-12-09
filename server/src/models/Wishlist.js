import mongoose from 'mongoose';

// One document per user holding an array of product ids.
// The unique index on `user` plus $addToSet makes duplicates impossible, even under race conditions.
const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

export default mongoose.model('Wishlist', wishlistSchema);
