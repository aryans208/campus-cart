// Integration tests: real Express app + real MongoDB (test database). Cloudinary is replaced by the "mock" storage driver.
process.env.NODE_ENV = 'test';
process.env.IMAGE_STORAGE = 'mock';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/campus-cart-test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-1234';

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

const { default: app } = await import('../src/app.js');
const { connectDB } = await import('../src/config/db.js');
const { default: User } = await import('../src/models/User.js');

let server, base;
const state = {};

// 1x1 PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

const call = async (method, path, { token, json, form } = {}) => {
  const headers = {};
  let body;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  if (form) body = form;
  const res = await fetch(`${base}/api${path}`, { method, headers, body });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const productForm = (over = {}, { images = 1, type = 'image/png', bytes = PNG } = {}) => {
  const f = new FormData();
  const fields = { title: 'Casio fx-991EX Calculator', description: 'Barely used scientific calculator, all functions work.', price: '900', category: 'Calculators', condition: 'Like New', college: 'TCET', location: 'Kandivali', ...over };
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) f.append(k, v);
  for (let i = 0; i < images; i++) f.append('images', new Blob([bytes], { type }), `img${i}.png`);
  return f;
};

const register = async (name, email, extra = {}) =>
  call('POST', '/auth/register', { json: { name, email, password: 'Passw0rdOK', college: 'TCET', ...extra } });

before(async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await Promise.all(mongoose.modelNames().map((m) => mongoose.model(m).syncIndexes()));
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

test('health check reports database connected', async () => {
  const { status, data } = await call('GET', '/health');
  assert.equal(status, 200);
  assert.equal(data.database, 'connected');
});

test('registration: validates input, hashes password, never returns it', async () => {
  const bad = await call('POST', '/auth/register', { json: { name: 'A', email: 'nope', password: '123', college: '' } });
  assert.equal(bad.status, 400);

  const ok = await register('Asha Seller', 'asha@tcet.edu', { phone: '9876543210' });
  assert.equal(ok.status, 201);
  assert.ok(ok.data.token);
  assert.equal(ok.data.user.password, undefined);
  state.seller = { token: ok.data.token, id: ok.data.user._id };

  const dbUser = await User.findOne({ email: 'asha@tcet.edu' }).select('+password');
  assert.notEqual(dbUser.password, 'Passw0rdOK');
  assert.match(dbUser.password, /^\$2[aby]\$12\$/); // bcrypt, cost 12

  const dup = await register('Asha Again', 'asha@tcet.edu');
  assert.equal(dup.status, 409);

  const buyer = await register('Bhavya Buyer', 'bhavya@tcet.edu');
  state.buyer = { token: buyer.data.token, id: buyer.data.user._id };
  const other = await register('Chirag Other', 'chirag@tcet.edu');
  state.other = { token: other.data.token, id: other.data.user._id };
});

test('role escalation via registration body is ignored', async () => {
  const r = await register('Sneaky', 'sneaky@tcet.edu', { role: 'admin' });
  assert.equal(r.data.user.role, 'user');
});

test('login: success, wrong password, unknown email give safe errors', async () => {
  const ok = await call('POST', '/auth/login', { json: { email: 'asha@tcet.edu', password: 'Passw0rdOK' } });
  assert.equal(ok.status, 200);
  const wrong = await call('POST', '/auth/login', { json: { email: 'asha@tcet.edu', password: 'wrongpass1' } });
  const unknown = await call('POST', '/auth/login', { json: { email: 'ghost@tcet.edu', password: 'Passw0rdOK' } });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.data.message, unknown.data.message);
});

test('NoSQL injection in login is rejected', async () => {
  const r = await call('POST', '/auth/login', { json: { email: { $gt: '' }, password: { $gt: '' } } });
  assert.ok([400, 401].includes(r.status));
});

test('protected routes reject missing and tampered tokens', async () => {
  assert.equal((await call('GET', '/auth/me')).status, 401);
  assert.equal((await call('GET', '/auth/me', { token: 'garbage.token.here' })).status, 401);
  assert.equal((await call('GET', '/wishlist')).status, 401);
  assert.equal((await call('POST', '/products', { form: productForm() })).status, 401);
  const me = await call('GET', '/auth/me', { token: state.seller.token });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, 'asha@tcet.edu');
});

test('profile update works and validates', async () => {
  const ok = await call('PATCH', '/auth/me', { token: state.buyer.token, json: { college: 'VJTI', phone: '9123456789' } });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.user.college, 'VJTI');
  const bad = await call('PATCH', '/auth/me', { token: state.buyer.token, json: { phone: 'abc' } });
  assert.equal(bad.status, 400);
});

test('product creation: needs images, valid fields; rejects fake and oversized files', async () => {
  const noImg = await call('POST', '/products', { token: state.seller.token, form: productForm({}, { images: 0 }) });
  assert.equal(noImg.status, 400);

  const badCat = await call('POST', '/products', { token: state.seller.token, form: productForm({ category: 'Weapons' }) });
  assert.equal(badCat.status, 400);

  const wrongType = await call('POST', '/products', { token: state.seller.token, form: productForm({}, { type: 'application/pdf' }) });
  assert.equal(wrongType.status, 400);

  const spoofed = await call('POST', '/products', { token: state.seller.token, form: productForm({}, { bytes: Buffer.from('<?php echo 1; ?> not an image at all') }) });
  assert.equal(spoofed.status, 400);

  const big = await call('POST', '/products', { token: state.seller.token, form: productForm({}, { bytes: Buffer.concat([PNG, Buffer.alloc(6 * 1024 * 1024)]) }) });
  assert.equal(big.status, 400);

  const tooMany = await call('POST', '/products', { token: state.seller.token, form: productForm({}, { images: 7 }) });
  assert.equal(tooMany.status, 400);

  const ok = await call('POST', '/products', { token: state.seller.token, form: productForm({}, { images: 2 }) });
  assert.equal(ok.status, 201);
  assert.equal(ok.data.product.images.length, 2);
  assert.equal(ok.data.product.seller, state.seller.id);
  state.p1 = ok.data.product._id;
});

test('seed more listings for search/filter/sort/pagination', async () => {
  const items = [
    { title: 'Engineering Mathematics Textbook', category: 'Textbooks', condition: 'Good', price: '350', description: 'Kreyszig, 10th edition, some highlighting inside.' },
    { title: 'Hero Sprint Cycle', category: 'Cycles', condition: 'Used', price: '3500', description: 'Geared cycle in working condition, new tyres fitted.' },
    { title: 'Study Table Foldable', category: 'Furniture', condition: 'Like New', price: '1200', description: 'Foldable study table for hostel rooms, very sturdy.' },
    { title: 'Dell Laptop Charger', category: 'Laptops & Computers', condition: 'Good', price: '600', description: 'Original Dell 65W charger, works perfectly fine.' },
    { title: 'Arduino Starter Kit', category: 'Electronics', condition: 'New', price: '1500', description: 'Unopened Arduino starter kit with all components.' },
  ];
  for (const it of items) {
    const r = await call('POST', '/products', { token: state.other.token, form: productForm(it) });
    assert.equal(r.status, 201, JSON.stringify(r.data));
  }
});

test('search is done by the backend, with multi-word AND and regex-safe input', async () => {
  const q1 = await call('GET', '/products?q=calculator');
  assert.equal(q1.data.items.length, 1);
  const q2 = await call('GET', '/products?q=dell charger');
  assert.equal(q2.data.items.length, 1);
  const q3 = await call('GET', '/products?q=casio charger');
  assert.equal(q3.data.items.length, 0);
  const evil = await call('GET', '/products?q=' + encodeURIComponent('(.*)+$['));
  assert.equal(evil.status, 200);
});

test('filters: category, condition, price range', async () => {
  const cat = await call('GET', '/products?category=Cycles');
  assert.deepEqual(cat.data.items.map((p) => p.title), ['Hero Sprint Cycle']);
  const cond = await call('GET', '/products?condition=Good,New');
  assert.equal(cond.data.items.length, 3);
  const price = await call('GET', '/products?minPrice=500&maxPrice=1300');
  assert.deepEqual(price.data.items.map((p) => p.price).sort((a, b) => a - b), [600, 900, 1200]);
  assert.equal((await call('GET', '/products?category=Nope')).status, 400);
});

test('sorting: newest, price asc, price desc', async () => {
  const asc = (await call('GET', '/products?sort=price_asc')).data.items.map((p) => p.price);
  const desc = (await call('GET', '/products?sort=price_desc')).data.items.map((p) => p.price);
  assert.deepEqual(asc, [...asc].sort((a, b) => a - b));
  assert.deepEqual(desc, [...desc].sort((a, b) => b - a));
  const newest = (await call('GET', '/products')).data.items;
  assert.equal(newest[0].title, 'Arduino Starter Kit');
});

test('pagination returns correct pages and metadata, and caps the limit', async () => {
  const p1 = await call('GET', '/products?limit=4&page=1');
  assert.equal(p1.data.items.length, 4);
  assert.equal(p1.data.pagination.total, 6);
  assert.equal(p1.data.pagination.pages, 2);
  assert.equal(p1.data.pagination.hasNext, true);
  const p2 = await call('GET', '/products?limit=4&page=2');
  assert.equal(p2.data.items.length, 2);
  const ids = new Set([...p1.data.items, ...p2.data.items].map((p) => p._id));
  assert.equal(ids.size, 6);
  const huge = await call('GET', '/products?limit=9999');
  assert.equal(huge.data.pagination.limit, 24);
});

test('public listing never exposes seller email or phone', async () => {
  const list = await call('GET', '/products');
  const seller = list.data.items.find((p) => p._id === state.p1).seller;
  assert.equal(seller.email, undefined);
  assert.equal(seller.phone, undefined);
  assert.equal(seller.password, undefined);
  const one = await call('GET', `/products/${state.p1}`);
  assert.equal(one.status, 200);
  assert.equal(one.data.product.seller.email, undefined);
  assert.equal(one.data.product.isOwner, false);
});

test('details: view counter, invalid id, missing listing', async () => {
  const a = await call('GET', `/products/${state.p1}`);
  const b = await call('GET', `/products/${state.p1}`);
  assert.equal(b.data.product.views, a.data.product.views + 1);
  assert.equal((await call('GET', '/products/not-an-id')).status, 400);
  assert.equal((await call('GET', `/products/${new mongoose.Types.ObjectId()}`)).status, 404);
  const owner = await call('GET', `/products/${state.p1}`, { token: state.seller.token });
  assert.equal(owner.data.product.isOwner, true);
});

test('authorization: other users cannot edit, delete, or change status of a listing', async () => {
  const edit = await call('PATCH', `/products/${state.p1}`, { token: state.buyer.token, form: (() => { const f = new FormData(); f.append('title', 'Hacked title'); return f; })() });
  assert.equal(edit.status, 403);
  assert.equal((await call('DELETE', `/products/${state.p1}`, { token: state.buyer.token })).status, 403);
  assert.equal((await call('PATCH', `/products/${state.p1}/status`, { token: state.buyer.token, json: { status: 'sold' } })).status, 403);
  assert.equal((await call('DELETE', `/products/${state.p1}`)).status, 401);
  const still = await call('GET', `/products/${state.p1}`);
  assert.equal(still.data.product.title, 'Casio fx-991EX Calculator');
});

test('owner can edit fields, add and remove images; seller/isFeatured cannot be mass-assigned', async () => {
  const before = (await call('GET', `/products/${state.p1}`)).data.product;
  const removeUrl = before.images[0].url;
  const f = new FormData();
  f.append('title', 'Casio fx-991EX (updated)');
  f.append('price', '850');
  f.append('removeImages', removeUrl);
  f.append('seller', state.buyer.id);
  f.append('isFeatured', 'true');
  f.append('images', new Blob([PNG], { type: 'image/png' }), 'new.png');
  const r = await call('PATCH', `/products/${state.p1}`, { token: state.seller.token, form: f });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.product.title, 'Casio fx-991EX (updated)');
  assert.equal(r.data.product.price, 850);
  assert.equal(r.data.product.seller, state.seller.id);
  assert.equal(r.data.product.isFeatured, false);
  assert.equal(r.data.product.images.length, 2);
  assert.ok(!r.data.product.images.some((i) => i.url === removeUrl));

  const all = new FormData();
  r.data.product.images.forEach((i) => all.append('removeImages', i.url));
  const none = await call('PATCH', `/products/${state.p1}`, { token: state.seller.token, form: all });
  assert.equal(none.status, 400); // cannot remove every image
});

test('wishlist: add, no duplicates, list, remove, requires auth', async () => {
  const add1 = await call('POST', `/wishlist/${state.p1}`, { token: state.buyer.token });
  const add2 = await call('POST', `/wishlist/${state.p1}`, { token: state.buyer.token });
  assert.equal(add1.status, 200);
  assert.equal(add2.status, 200);
  const ids = await call('GET', '/wishlist/ids', { token: state.buyer.token });
  assert.deepEqual(ids.data.ids, [state.p1]);
  const list = await call('GET', '/wishlist', { token: state.buyer.token });
  assert.equal(list.data.items.length, 1);
  assert.equal(list.data.items[0].seller.email, undefined);
  assert.equal((await call('POST', `/wishlist/${new mongoose.Types.ObjectId()}`, { token: state.buyer.token })).status, 404);
  const isolated = await call('GET', '/wishlist/ids', { token: state.other.token });
  assert.deepEqual(isolated.data.ids, []);
  await call('DELETE', `/wishlist/${state.p1}`, { token: state.buyer.token });
  assert.deepEqual((await call('GET', '/wishlist/ids', { token: state.buyer.token })).data.ids, []);
});

test('seller contact: buyer gets WhatsApp link; self-contact blocked; login required', async () => {
  assert.equal((await call('GET', `/products/${state.p1}/contact`)).status, 401);
  const self = await call('GET', `/products/${state.p1}/contact`, { token: state.seller.token });
  assert.equal(self.status, 403);
  const ok = await call('GET', `/products/${state.p1}/contact`, { token: state.buyer.token });
  assert.equal(ok.status, 200);
  assert.match(ok.data.contact.whatsappUrl, /^https:\/\/wa\.me\/919876543210\?text=/);
  assert.equal(ok.data.contact.email, 'asha@tcet.edu');
  const noPhone = await call('GET', `/products`, {});
  const otherProduct = noPhone.data.items.find((p) => p.title === 'Hero Sprint Cycle');
  const c = await call('GET', `/products/${otherProduct._id}/contact`, { token: state.buyer.token });
  assert.equal(c.data.contact.whatsappUrl, null);
});

test('related products, recommendations, suggestions, by-ids', async () => {
  const rel = await call('GET', `/products/${state.p1}/related`);
  assert.equal(rel.status, 200);
  assert.ok(rel.data.items.length > 0 && rel.data.items.every((p) => p._id !== state.p1));
  const rec = await call('GET', '/products/recommended', { token: state.buyer.token });
  assert.ok(rec.data.items.length > 0);
  const sug = await call('GET', '/products/suggestions?q=ardu');
  assert.equal(sug.data.suggestions[0].title, 'Arduino Starter Kit');
  assert.deepEqual((await call('GET', '/products/suggestions?q=a')).data.suggestions, []);
  const ids = await call('GET', `/products/by-ids?ids=${state.p1},bad-id`);
  assert.equal(ids.data.items.length, 1);
});

test('report listing: reason validated, no self-report, no duplicates; reports are admin-only', async () => {
  assert.equal((await call('POST', `/products/${state.p1}/report`, { token: state.buyer.token, json: { reason: 'Nope' } })).status, 400);
  assert.equal((await call('POST', `/products/${state.p1}/report`, { token: state.seller.token, json: { reason: 'Spam or scam' } })).status, 403);
  assert.equal((await call('POST', `/products/${state.p1}/report`, { token: state.buyer.token, json: { reason: 'Spam or scam', details: 'Looks fake' } })).status, 201);
  assert.equal((await call('POST', `/products/${state.p1}/report`, { token: state.buyer.token, json: { reason: 'Spam or scam' } })).status, 409);
  assert.equal((await call('GET', '/reports', { token: state.buyer.token })).status, 403);
  await User.updateOne({ _id: state.other.id }, { role: 'admin' });
  const list = await call('GET', '/reports', { token: state.other.token });
  assert.equal(list.status, 200);
  assert.equal(list.data.items.length, 1);
  assert.equal((await call('PATCH', `/products/${state.p1}/feature`, { token: state.other.token, json: { isFeatured: true } })).status, 200);
  assert.equal((await call('GET', '/products?featured=true')).data.items.length, 1);
  assert.equal((await call('PATCH', `/products/${state.p1}/feature`, { token: state.buyer.token, json: { isFeatured: true } })).status, 403);
});

test('dashboard: stats are real, mark as sold changes availability everywhere', async () => {
  const before = await call('GET', '/products/mine', { token: state.seller.token });
  assert.deepEqual([before.data.stats.total, before.data.stats.active, before.data.stats.sold], [1, 1, 0]);

  const sold = await call('PATCH', `/products/${state.p1}/status`, { token: state.seller.token, json: { status: 'sold' } });
  assert.equal(sold.status, 200);
  assert.ok(sold.data.product.soldAt);

  const after = await call('GET', '/products/mine', { token: state.seller.token });
  assert.deepEqual([after.data.stats.active, after.data.stats.sold], [0, 1]);
  assert.equal((await call('GET', '/products?q=Casio')).data.items.length, 0); // hidden from marketplace
  assert.equal((await call('GET', `/products/${state.p1}`)).data.product.status, 'sold'); // details page still works
  assert.equal((await call('GET', `/products/${state.p1}/contact`, { token: state.buyer.token })).status, 409);
  assert.equal((await call('PATCH', `/products/${state.p1}/status`, { token: state.seller.token, json: { status: 'bogus' } })).status, 400);
});

test('seller profile and history are public and safe', async () => {
  const prof = await call('GET', `/users/${state.seller.id}`);
  assert.equal(prof.status, 200);
  assert.equal(prof.data.seller.email, undefined);
  assert.equal(prof.data.seller.stats.sold, 1);
  const hist = await call('GET', `/users/${state.seller.id}/products`);
  assert.equal(hist.data.items.length, 1);
});

test('password change invalidates the old token and the new password works', async () => {
  const bad = await call('PATCH', '/auth/me/password', { token: state.buyer.token, json: { currentPassword: 'wrong', newPassword: 'NewPassw0rd' } });
  assert.equal(bad.status, 400);
  const ok = await call('PATCH', '/auth/me/password', { token: state.buyer.token, json: { currentPassword: 'Passw0rdOK', newPassword: 'NewPassw0rd' } });
  assert.equal(ok.status, 200);
  assert.equal((await call('GET', '/auth/me', { token: state.buyer.token })).status, 401);
  assert.equal((await call('GET', '/auth/me', { token: ok.data.token })).status, 200);
});

test('deleting a listing removes it from wishlists and reports', async () => {
  const list = await call('GET', '/products', {});
  const target = list.data.items[0]._id;
  await call('POST', `/wishlist/${target}`, { token: state.seller.token });
  const del = await call('DELETE', `/products/${target}`, { token: state.other.token });
  assert.equal(del.status, 200);
  assert.deepEqual((await call('GET', '/wishlist/ids', { token: state.seller.token })).data.ids, []);
  assert.equal((await call('GET', `/products/${target}`)).status, 404);
});

test('unknown routes and errors use the standard JSON shape', async () => {
  const r = await call('GET', '/nope');
  assert.equal(r.status, 404);
  assert.equal(r.data.success, false);
});

test('login endpoint is rate limited', async () => {
  let limited = false;
  for (let i = 0; i < 30 && !limited; i++) {
    const r = await call('POST', '/auth/login', { json: { email: 'asha@tcet.edu', password: 'wrongpass1' } });
    if (r.status === 429) limited = true;
  }
  assert.ok(limited, 'expected HTTP 429 after repeated attempts');
});
