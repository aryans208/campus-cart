// Demo data for local development and screenshots.
// Usage on an empty database:            npm run seed
// Usage on a database that has data:     npm run seed -- --wipe
// WARNING: with --wipe it deletes ALL users, products, wishlists and reports in the configured database.
// To only replace old random demo photos without deleting anything, use: npm run demo-images
import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Wishlist from '../models/Wishlist.js';
import Report from '../models/Report.js';
import { DEMO_IMAGES } from './demoImages.js';

if (env.isProd && !process.argv.includes('--force')) {
  console.error('Refusing to seed a production database. Pass --force if you really mean it.');
  process.exit(1);
}

const PASSWORD = 'Demo@1234';
// Each demo listing has a matching product photo (see demoImages.js). Real listings use Cloudinary.

const users = [
  { name: 'Campus Admin', email: 'admin@campuscart.dev', college: 'TCET Mumbai', role: 'admin' },
  { name: 'Aarav Mehta', email: 'aarav@campuscart.dev', college: 'TCET Mumbai', phone: '9876543210' },
  { name: 'Riya Sharma', email: 'riya@campuscart.dev', college: 'VJTI Mumbai', phone: '9123456780' },
  { name: 'Kabir Singh', email: 'kabir@campuscart.dev', college: 'TCET Mumbai' },
  { name: 'Ananya Iyer', email: 'ananya@campuscart.dev', college: 'DJ Sanghvi College', phone: '9988776655' },
];

// [seller index, title, description, price, category, condition, college, location, extra]
const catalog = [
  [1, 'Engineering Mathematics - H.K. Dass', 'Complete textbook for first-year engineering mathematics. Clean pages, minimal highlighting in two chapters. Great for exam prep.', 280, 'Textbooks', 'Good', 'TCET Mumbai', 'Kandivali East', { feat: true }],
  [1, 'Casio fx-991EX ClassWiz Calculator', 'Scientific calculator with 552 functions. Works perfectly and comes with the original cover. Allowed in most university exams.', 950, 'Calculators', 'Like New', 'TCET Mumbai', 'Kandivali East', { feat: true }],
  [2, 'Hero Sprint 21-Speed Cycle', 'Geared cycle in good running condition, new tyres and a fresh chain. Ideal for commuting from the hostel to campus.', 3800, 'Cycles', 'Used', 'VJTI Mumbai', 'Matunga', { feat: true }],
  [2, 'Dell Inspiron 15 (i5, 8GB, 512GB SSD)', 'Used for two years, battery holds around 3 hours. Small scratch on the lid. Charger and sleeve included.', 28500, 'Laptops & Computers', 'Good', 'VJTI Mumbai', 'Matunga', { feat: true }],
  [3, 'Foldable Study Table', 'Sturdy foldable table, perfect for hostel rooms. Easy to carry and store. Minor wear on the edges.', 1100, 'Furniture', 'Good', 'TCET Mumbai', 'Hostel Block B', {}],
  [3, 'Arduino Uno Starter Kit', 'Unopened starter kit with breadboard, sensors, LEDs and jumper wires. Bought for a project that never happened.', 1450, 'Electronics', 'New', 'TCET Mumbai', 'Kandivali East', { feat: true }],
  [4, 'Data Structures using C - Reema Thareja', 'Standard second-year textbook. Some pencil notes in the margins, binding intact.', 320, 'Textbooks', 'Used', 'DJ Sanghvi College', 'Vile Parle', {}],
  [4, 'Boat Rockerz 450 Headphones', 'Wireless headphones, 12-hour battery. Cushions slightly worn but sound quality is perfect.', 700, 'Electronics', 'Good', 'DJ Sanghvi College', 'Vile Parle', {}],
  [1, 'Drafter & Drawing Kit (Mini)', 'Mini drafter with set squares, compass and pencils. Used for one semester of Engineering Graphics.', 350, 'Stationery', 'Like New', 'TCET Mumbai', 'Kandivali East', {}],
  [2, 'Electric Kettle 1.5L', 'Stainless steel kettle, ideal for hostel noodles and tea. Works fine, no leaks.', 450, 'Hostel Essentials', 'Good', 'VJTI Mumbai', 'Matunga', {}],
  [3, 'Mattress Single Bed (Foam)', 'Single bed foam mattress, 4 inches thick. Washed cover included. Pickup only.', 1500, 'Hostel Essentials', 'Used', 'TCET Mumbai', 'Hostel Block B', {}],
  [4, 'Logitech M331 Silent Mouse', 'Silent-click wireless mouse with USB receiver. Hardly used.', 550, 'Electronics', 'Like New', 'DJ Sanghvi College', 'Vile Parle', {}],
  [1, 'Digital Electronics - Morris Mano', 'Classic text for the digital logic course. Pages are clean and the cover is intact.', 300, 'Textbooks', 'Good', 'TCET Mumbai', 'Kandivali East', {}],
  [2, 'Ergonomic Office Chair', 'Adjustable height with lumbar support. A few scuffs on the armrests but very comfortable for long study hours.', 2600, 'Furniture', 'Good', 'VJTI Mumbai', 'Matunga', {}],
  [3, 'Lab Coat (Size M)', 'White lab coat, washed and ironed. Used for two semesters of chemistry labs.', 200, 'Other', 'Good', 'TCET Mumbai', 'Kandivali East', {}],
  [4, 'Scientific Calculator Casio fx-82MS', 'Reliable classic calculator that is accepted in all exams. Light scratches on the display cover.', 450, 'Calculators', 'Used', 'DJ Sanghvi College', 'Vile Parle', {}],
  [1, 'Raspberry Pi 4 (4GB) with Case', 'Pi 4 Model B with official case and 32GB SD card preloaded with Raspbian. Used for one IoT project.', 4800, 'Electronics', 'Like New', 'TCET Mumbai', 'Kandivali East', {}],
  [2, 'Firefox Bike Helmet', 'Adult size helmet, no cracks or damage. Used for a few months only.', 500, 'Cycles', 'Good', 'VJTI Mumbai', 'Matunga', {}],
  [3, 'Operating System Concepts - Galvin', 'Dinosaur book, 9th edition. Some highlighting in the first chapters, otherwise very clean.', 480, 'Textbooks', 'Good', 'TCET Mumbai', 'Kandivali East', {}],
  [4, 'Whiteboard with Markers (2x3 ft)', 'Magnetic whiteboard, good for group study sessions. Comes with 4 markers and a duster.', 650, 'Stationery', 'Like New', 'DJ Sanghvi College', 'Vile Parle', {}],
  [1, 'Bajaj Table Fan', 'Three-speed table fan, quiet and reliable. Survived two Mumbai summers.', 600, 'Hostel Essentials', 'Used', 'TCET Mumbai', 'Kandivali East', {}],
  [2, 'Mechanical Keyboard (Blue Switches)', 'Tenkeyless layout with RGB backlight. All keys work. Loud, so maybe not for roommates!', 1800, 'Electronics', 'Good', 'VJTI Mumbai', 'Matunga', {}],
  [3, 'Engineering Graphics Sheets (A2 pack)', 'Pack of 20 A2 drawing sheets, unused. Bought extra at the start of the semester.', 150, 'Stationery', 'New', 'TCET Mumbai', 'Kandivali East', {}],
  [4, 'Philips Bluetooth Speaker', 'Portable speaker with 8 hours of battery. Light scuffs, sounds great.', 900, 'Electronics', 'Good', 'DJ Sanghvi College', 'Vile Parle', {}],
];

const missing = catalog.map((c) => c[1]).filter((title) => !DEMO_IMAGES[title]);
if (missing.length) {
  console.error('No demo photo for: %s', missing.join(', '));
  process.exit(1);
}

await connectDB();

// Never wipe a database that already holds data unless the person explicitly asked for it
const existing = await Promise.all([User.estimatedDocumentCount(), Product.estimatedDocumentCount()]);
if ((existing[0] || existing[1]) && !process.argv.includes('--wipe')) {
  console.error(
    `This database already has ${existing[0]} users and ${existing[1]} products.\n` +
      'Seeding deletes ALL of them. Re-run with --wipe to confirm (npm run seed -- --wipe),\n' +
      'or run "npm run demo-images" to only update the photos of existing demo listings.'
  );
  await disconnectDB();
  process.exit(1);
}

await Promise.all([User.deleteMany({}), Product.deleteMany({}), Wishlist.deleteMany({}), Report.deleteMany({})]);

const created = [];
for (const u of users) created.push(await User.create({ ...u, password: PASSWORD })); // save() triggers bcrypt hashing

const day = 24 * 60 * 60 * 1000;
const docs = catalog.map(([s, title, description, price, category, condition, college, location, extra], i) => ({
  seller: created[s]._id, title, description, price, category, condition, college, location,
  images: DEMO_IMAGES[title],
  isFeatured: Boolean(extra.feat),
  views: Math.floor(Math.random() * 120),
  // spread over the last few weeks so "newest" sorting looks realistic
  createdAt: new Date(Date.now() - i * 1.3 * day),
}));
// insertMany with timestamps:false lets us keep the custom createdAt dates
const products = await Product.insertMany(docs, { timestamps: false });

// A sold item so the dashboard and seller profile show real "sold" history
const soldOne = products[8];
await Product.updateOne({ _id: soldOne._id }, { status: 'sold', soldAt: new Date() });

await Wishlist.create({ user: created[1]._id, products: [products[2]._id, products[5]._id] });

console.log(`Seeded ${created.length} users and ${products.length} products.\n`);
console.log('Demo logins (password for all: %s)', PASSWORD);
users.forEach((u) => console.log(`  ${u.role === 'admin' ? 'admin' : 'user '}  ${u.email}`));

await disconnectDB();
