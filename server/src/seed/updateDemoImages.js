// Safe, non-destructive migration: replaces the random picsum.photos images on the original demo
// listings with matching product photos. It never deletes anything.
//
//   npm run demo-images            -> dry run: shows what would change, writes nothing
//   npm run demo-images -- --apply -> performs the update
//
// A listing is updated only when ALL of these are true:
//   1. its title exactly matches one of the 24 demo titles,
//   2. its seller is one of the demo accounts (@campuscart.dev),
//   3. every one of its images is an old picsum.photos demo image with no Cloudinary publicId.
// Listings with real uploaded photos, and listings created by real users, are never touched.
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { DEMO_IMAGES, isOldDemoImage } from './demoImages.js';

const apply = process.argv.includes('--apply');
if (env.isProd && apply && !process.argv.includes('--force')) {
  console.error('Production database detected. Pass --force together with --apply if you really mean it.');
  process.exit(1);
}

await connectDB();

const demoSellers = await User.find({ email: /@campuscart\.dev$/i }).select('_id').lean();
const candidates = await Product.find({
  title: { $in: Object.keys(DEMO_IMAGES) },
  seller: { $in: demoSellers.map((u) => u._id) },
}).select('title images');

const toUpdate = candidates.filter((p) => p.images.length > 0 && p.images.every(isOldDemoImage));
const skipped = candidates.length - toUpdate.length;

console.log(`Demo listings found: ${candidates.length}`);
console.log(`Still using random demo photos: ${toUpdate.length}`);
if (skipped) console.log(`Skipped (already updated or have uploaded photos): ${skipped}`);

for (const p of toUpdate) {
  console.log(`  ${apply ? 'updating' : 'would update'}: ${p.title}`);
  if (apply) await Product.updateOne({ _id: p._id }, { $set: { images: DEMO_IMAGES[p.title] } }, { timestamps: false });
}

if (!apply && toUpdate.length) console.log('\nDry run only. Re-run with --apply to write these changes: npm run demo-images -- --apply');
if (apply) console.log(`\nUpdated ${toUpdate.length} listing(s). Nothing was deleted.`);

await disconnectDB();
