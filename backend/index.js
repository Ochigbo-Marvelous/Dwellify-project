const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// CORS ORIGINS 
app.use(cors({
origin: [
  'http://localhost:5000',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5500', 
  'http://localhost:5500',
  'https://Dwellify-fr.onrender.com' 
],
  credentials: true
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// SERVE ENTIRE FRONTEND DIR 
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/student', express.static(path.join(__dirname, '../frontend/student')));
app.use('/login', express.static(path.join(__dirname, '../frontend/login')));

// Logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Connect DB
(async () => {
  try {
    await connectDB();
    console.log('MongoDB connected');
  } catch (err) {
    console.error('DB error:', err.message);
    process.exit(1);
  }
})();

// ROUTES 
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/apartments', require('./routes/apartmentRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/escrow', require('./routes/escrowRoutes'));
app.use('/api/v1/notifications', require('./routes/notificationRoutes'));
app.use('/api/ratings', require('./routes/ratingRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// CRITICAL: MOUNT apiRoutes LAST 
app.use('/api', require('./routes/apiRoutes'));

// Root
app.get('/', (req, res) => {
  res.send('Dwellify backend running!');
});

// 404
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});