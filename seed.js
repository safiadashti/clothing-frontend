// Run: npm run seed  -> admin account + sample products bana dega
require('dotenv').config();
const mongoose = require('mongoose'), bcrypt = require('bcryptjs');
const { User, Product } = require('./models');
const img = id => `https://images.unsplash.com/${id}?w=600&q=80`;
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL || 'admin@store.com';
    await User.findOneAndUpdate(
    { email },
    { name: 'Store Admin', role: 'admin', password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10), avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Admin' },
    { upsert: true }
  );
  if (!(await Product.countDocuments())) {
    const sizes = ['S', 'M', 'L', 'XL'];
    await Product.insertMany([
      ['Classic White Tee', 1499, 'photo-1521572163474-6864f9cf17ab', 'T-Shirts'],
      ['Midnight Black Tee', 1699, 'photo-1583743814966-8936f5b7be1a', 'T-Shirts'],
      ['Slim Fit Denim', 3999, 'photo-1542272604-787c3835535d', 'Jeans'],
      ['Street Bomber Jacket', 7499, 'photo-1551028719-00167b16eac5', 'Jackets'],
      ['Tailored Blazer', 9999, 'photo-1594938298603-c8148c4dae35', 'Jackets'],
      ['Everyday Essentials Set', 5499, 'photo-1434389677669-e08b4cac3105', 'Sets'],
    ].map(([name, price, id, category]) => ({ name, price, category, sizes, image: img(id), description: 'Soft, premium fabric with a modern fit.' })));
  }
  console.log('Seed complete'); process.exit();
})();
