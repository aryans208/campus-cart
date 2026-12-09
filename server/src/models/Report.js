import mongoose from 'mongoose';
import { REPORT_REASONS, REPORT_STATUSES } from '../config/constants.js';

const reportSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true, enum: { values: REPORT_REASONS, message: 'Invalid reason' } },
    details: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: REPORT_STATUSES, default: 'pending' },
  },
  { timestamps: true }
);

// A user can report a given listing only once
reportSchema.index({ product: 1, reporter: 1 }, { unique: true });
reportSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Report', reportSchema);
