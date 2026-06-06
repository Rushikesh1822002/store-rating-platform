const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const storeRoutes = require('./routes/storeRoutes');
const ratingRoutes = require('./routes/ratingRoutes');

const { getAdminStats } = require('./controllers/userController');
const { getOwnerStoreRatings } = require('./controllers/ratingController');
const { authenticate, authorize } = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: 'http://localhost:5173', // Vite development port
  credentials: true
}));

// Parse JSON request body
app.use(express.json());

// Log requests to console
app.use(morgan('dev'));

// Mount specific routes from user feedback directly
app.get('/api/admin/stats', authenticate, authorize('ADMIN'), getAdminStats);
app.get('/api/owner/ratings', authenticate, authorize('STORE_OWNER'), getOwnerStoreRatings);

// Mount standard API routers
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);

// Base route health check
app.get('/', (req, res) => {
  res.json({ message: 'Store Rating Platform API is active.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'An unexpected server error occurred' });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`Server is running in development mode on port ${PORT}`);
});
