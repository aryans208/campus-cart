import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import AppError from './AppError.js';

const isConfigured = () => Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);

let configured = false;
const ensureConfigured = () => {
  if (configured) return;
  if (!isConfigured()) {
    throw new AppError('Image uploads are not configured on the server (missing Cloudinary credentials)', 503);
  }
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
  configured = true;
};

const uploadOne = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'campus-cart/products',
        resource_type: 'image',
        // Cap dimensions and let Cloudinary pick the best format/quality to save free-plan bandwidth
        transformation: [{ width: 1600, height: 1600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => (error ? reject(error) : resolve({ url: result.secure_url, publicId: result.public_id }))
    );
    stream.end(file.buffer);
  });

// Upload many files. If any upload fails, already-uploaded ones are removed so nothing is orphaned.
export const uploadImages = async (files = []) => {
  if (env.imageStorage === 'mock') {
    return files.map((f) => {
      const id = crypto.randomBytes(6).toString('hex');
      return { url: `https://res.cloudinary.com/mock/image/upload/${id}.jpg`, publicId: `mock/${id}` };
    });
  }
  ensureConfigured();
  const settled = await Promise.allSettled(files.map(uploadOne));
  const failed = settled.find((s) => s.status === 'rejected');
  if (failed) {
    const done = settled.filter((s) => s.status === 'fulfilled').map((s) => s.value.publicId);
    await deleteImages(done);
    console.error('Cloudinary upload failed:', failed.reason?.message || failed.reason);
    throw new AppError('Image upload failed. Please try again.', 502);
  }
  return settled.map((s) => s.value);
};

// Best effort: a failed cleanup must never break the user's request
export const deleteImages = async (publicIds = []) => {
  const ids = publicIds.filter(Boolean);
  if (!ids.length || env.imageStorage === 'mock' || !isConfigured()) return;
  try {
    ensureConfigured();
    await Promise.all(ids.map((id) => cloudinary.uploader.destroy(id)));
  } catch (err) {
    console.error('Cloudinary cleanup failed:', err.message);
  }
};
