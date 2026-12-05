require('dotenv').config();
const express = require('express'), cors = require('cors'), mongoose = require('mongoose');
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// DB connection (Vercel serverless ke liye cached)
let conn;
app.use(async (req, res, next) => {
  try { conn = conn || mongoose.connect(process.env.MONGO_URI); await conn; next(); }
  catch (e) { conn = null; res.status(500).json({ message: 'Database error' }); }
});
app.get('/api', (q, r) => r.json({ ok: true, message: 'API chal rahi hai' }));
app.use('/api', require('../routes'));

if (require.main === module) app.listen(5000, () => console.log('Server: http://localhost:5000'));
module.exports = app;
