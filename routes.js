const r = require('express').Router(), jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs');
const { User, Product, Order } = require('./models');

const sign = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const safe = u => ({ id: u._id, name: u.name, email: u.email, avatar: u.avatar, role: u.role });
const wrap = f => (q, s) => f(q, s).catch(e => s.status(500).json({ message: e.message }));
const auth = async (q, s, n) => {
  try {
    const t = jwt.verify((q.headers.authorization || '').split(' ')[1], process.env.JWT_SECRET);
    q.user = await User.findById(t.id); if (!q.user) throw 0; n();
  } catch { s.status(401).json({ message: 'Pehle login karein' }); }
};
const admin = (q, s, n) => q.user.role === 'admin' ? n() : s.status(403).json({ message: 'Sirf admin' });

// ---- AUTH ----
r.post('/auth/signup', wrap(async (q, s) => {
  const { name, email, password, avatar } = q.body;
  if (!name || !email || !password) return s.status(400).json({ message: 'Saari fields zaroori hain' });
  if (await User.findOne({ email })) return s.status(400).json({ message: 'Email pehle se maujood hai' });
  const u = await User.create({ name, email, avatar, password: await bcrypt.hash(password, 10) });
  s.json({ token: sign(u), user: safe(u) });
}));
r.post('/auth/login', wrap(async (q, s) => {
  const u = await User.findOne({ email: q.body.email });
  if (!u || !(await bcrypt.compare(q.body.password, u.password))) return s.status(400).json({ message: 'Email ya password ghalat hai' });
  if (q.body.admin && u.role !== 'admin') return s.status(403).json({ message: 'Yeh admin account nahi hai' });
  s.json({ token: sign(u), user: safe(u) });
}));
r.get('/auth/me', auth, (q, s) => s.json(safe(q.user)));
r.put('/auth/avatar', auth, wrap(async (q, s) => { q.user.avatar = q.body.avatar; await q.user.save(); s.json(safe(q.user)); }));

// ---- PRODUCTS ----
r.get('/products', wrap(async (q, s) => s.json(await Product.find().sort('-createdAt'))));

// ---- WISHLIST ----
r.get('/wishlist', auth, wrap(async (q, s) => s.json((await q.user.populate('wishlist')).wishlist)));
r.post('/wishlist/:id', auth, wrap(async (q, s) => {
  const w = q.user.wishlist.map(String);
  q.user.wishlist = w.includes(q.params.id) ? w.filter(i => i !== q.params.id) : [...w, q.params.id];
  await q.user.save(); s.json(q.user.wishlist);
}));

// ---- CART ----
r.get('/cart', auth, wrap(async (q, s) => s.json((await q.user.populate('cart.product')).cart)));
r.post('/cart', auth, wrap(async (q, s) => {
  const { product, size } = q.body;
  const it = q.user.cart.find(c => String(c.product) === product && c.size === size);
  it ? it.qty++ : q.user.cart.push({ product, size });
  await q.user.save(); s.json(q.user.cart);
}));
r.put('/cart/:id', auth, wrap(async (q, s) => {
  const it = q.user.cart.id(q.params.id);
  if (q.body.qty < 1) it.deleteOne(); else it.qty = q.body.qty;
  await q.user.save(); s.json(q.user.cart);
}));

// ---- ORDERS ----
r.post('/orders', auth, wrap(async (q, s) => {
  const u = await q.user.populate('cart.product');
  const cart = u.cart.filter(c => c.product);
  if (!cart.length) return s.status(400).json({ message: 'Cart khali hai' });
  if (!q.body.address || !q.body.phone) return s.status(400).json({ message: 'Address aur phone likhein' });
  const items = cart.map(c => ({ name: c.product.name, image: c.product.image, price: c.product.price, qty: c.qty, size: c.size }));
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const o = await Order.create({ user: u._id, items, total, address: q.body.address, phone: q.body.phone });
  u.cart = []; await u.save(); s.json(o);
}));
r.get('/orders/my', auth, wrap(async (q, s) => s.json(await Order.find({ user: q.user._id }).sort('-createdAt'))));
r.put('/orders/:id/cancel', auth, wrap(async (q, s) => {
  const o = await Order.findOne({ _id: q.params.id, user: q.user._id });
  if (!o) return s.status(404).json({ message: 'Order nahi mila' });
  if (!['Pending', 'Processing'].includes(o.status)) return s.status(400).json({ message: 'Ab cancel nahi ho sakta' });
  o.status = 'Cancelled'; await o.save(); s.json(o);
}));

// ---- ADMIN ----
r.get('/admin/orders', auth, admin, wrap(async (q, s) => s.json(await Order.find().populate('user', 'name email avatar').sort('-createdAt'))));
r.put('/admin/orders/:id', auth, admin, wrap(async (q, s) => s.json(await Order.findByIdAndUpdate(q.params.id, { status: q.body.status }, { new: true }))));
r.get('/admin/users', auth, admin, wrap(async (q, s) => s.json(await User.find({ role: 'user' }).select('-password -cart -wishlist').sort('-createdAt'))));
r.post('/admin/products', auth, admin, wrap(async (q, s) => s.json(await Product.create({ ...q.body, sizes: q.body.sizes || ['S', 'M', 'L', 'XL'] }))));
r.delete('/admin/products/:id', auth, admin, wrap(async (q, s) => { await Product.findByIdAndDelete(q.params.id); s.json({ ok: true }); }));

module.exports = r;
