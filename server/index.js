import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import bookingRoutes from './routes/booking.js';
import userRoutes from './routes/user.js';
import paymentRoutes from './routes/payment.js';
import mlAnalyticsRoutes from './routes/ml-analytics.js';
import chatRoutes from './routes/chat.js';
import liveRoutes from './routes/live.js';
import pricingRoutes from './routes/pricing.js';
import disputeRoutes from './routes/disputes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vehiclehub')
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.log('MongoDB connection error:', err.message);
    console.log('--- RUNNING IN DEMO MODE (IN-MEMORY DATABASE) ---');
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/ml', mlAnalyticsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/live', liveRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/disputes', disputeRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
