const m = require('mongoose'), S = m.Schema, ID = S.Types.ObjectId;
const User = m.model('User', new S({
  name: String, email: { type: String, unique: true, lowercase: true }, password: String,
  avatar: String, role: { type: String, default: 'user' },
  wishlist: [{ type: ID, ref: 'Product' }],
  cart: [{ product: { type: ID, ref: 'Product' }, qty: { type: Number, default: 1 }, size: String }]
}, { timestamps: true }));
const Product = m.model('Product', new S({
  name: String, price: Number, image: String, category: String, description: String, sizes: [String]
}, { timestamps: true }));
const Order = m.model('Order', new S({
  user: { type: ID, ref: 'User' },
  items: [{ name: String, image: String, price: Number, qty: Number, size: String }],
  total: Number, address: String, phone: String, status: { type: String, default: 'Pending' }
}, { timestamps: true }));
module.exports = { User, Product, Order };
