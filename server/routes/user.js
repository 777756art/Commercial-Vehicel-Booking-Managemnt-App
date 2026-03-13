import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import User from '../models/User.js';
import { MockDB } from '../mockDb.js';
import mongoose from 'mongoose';

const router = express.Router();

// Get all users (admin)
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const users = await User.find().select('-password').sort({ createdAt: -1 });
      return res.json(users);
    }
    // MockDB fallback
    const users = await MockDB.User.find({});
    const sanitized = users.map(({ password, ...u }) => u);
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get users by role (admin)
router.get('/role/:role', authenticate, authorize('admin'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const users = await User.find({ role: req.params.role }).select('-password');
      return res.json(users);
    }
    const users = await MockDB.User.find({ role: req.params.role });
    const sanitized = users.map(({ password, ...u }) => u);
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get current user profile
router.get('/profile/me', authenticate, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.userId).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json(user);
    }
    const user = await MockDB.User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password, ...safe } = user;
    res.json(safe);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get user by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.params.id).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json(user);
    }
    const user = await MockDB.User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password, ...safe } = user;
    res.json(safe);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update user profile
router.patch('/:id', authenticate, async (req, res) => {
  try {
    // Check if user is updating their own profile or is admin
    if (req.userId !== req.params.id && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, phone, licenseNumber, vehicleType, isAvailable } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (licenseNumber && user.role === 'driver') user.licenseNumber = licenseNumber;
    if (vehicleType && user.role === 'driver') user.vehicleType = vehicleType;
    if (isAvailable !== undefined && user.role === 'driver') user.isAvailable = isAvailable;

    await user.save();
    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Deactivate user (admin)
router.patch('/:id/deactivate', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = false;
    await user.save();

    res.json({
      message: 'User deactivated',
      user: user.toJSON(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Activate user (admin)
router.patch('/:id/activate', authenticate, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = true;
    await user.save();

    res.json({
      message: 'User activated',
      user: user.toJSON(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Rate user (driver rating)
router.patch('/:id/rate', authenticate, async (req, res) => {
  try {
    const { rating } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate new average rating
    const currentTotal = user.rating * user.totalRatings;
    user.totalRatings += 1;
    user.rating = (currentTotal + rating) / user.totalRatings;

    await user.save();

    res.json({
      message: 'User rated successfully',
      user: user.toJSON(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get driver-specific stats
router.get('/driver/stats', authenticate, authorize('driver'), async (req, res) => {
  try {
    const isMongoConnected = mongoose.connection.readyState === 1;
    let bookings = [];
    if (isMongoConnected) {
      const Booking = (await import('../models/Booking.js')).default;
      bookings = await Booking.find({ driverId: req.userId });
    } else {
      bookings = await MockDB.Booking.find({ driverId: req.userId });
    }

    const completedTrips = bookings.filter(b => b.status === 'completed');
    const totalEarnings = completedTrips.reduce((sum, b) => sum + (b.finalPrice || b.estimatedPrice || 0), 0);

    // Last 7 days earnings
    const now = new Date();
    const earningsTrend = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (6 - i));
      const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dailyTotal = completedTrips.filter(b => {
        const bd = new Date(b.createdAt);
        return bd.toDateString() === d.toDateString();
      }).reduce((sum, b) => sum + (b.finalPrice || b.estimatedPrice || 0), 0);
      return { day: dayStr, amount: dailyTotal };
    });

    res.json({
      totalEarnings,
      tripsCompleted: completedTrips.length,
      earningsTrend,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching driver stats', error: err.message });
  }
});

// Get driver business efficiency insights
router.get('/driver/efficiency', authenticate, authorize('driver'), async (req, res) => {
  try {
    const bookings = await MockDB.Booking.find({ driverId: req.userId, status: 'completed' });

    // Efficiency by hour (simulated logic)
    const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => {
      const count = bookings.filter(b => new Date(b.createdAt).getHours() === hour).length;
      return { hour: `${hour}:00`, efficiency: Math.min(100, count * 20 + Math.random() * 20) };
    });

    res.json({
      hourlyDistribution,
      averageTurnaround: '42 mins',
      fuelEfficiency: '8.4 km/L',
      platformRating: 4.9
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching efficiency data', error: err.message });
  }
});

// Get/Create maintenance logs
router.get('/driver/maintenance', authenticate, authorize('driver'), async (req, res) => {
  try {
    const logs = await MockDB.Maintenance.find({ driverId: req.userId });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching maintenance logs', error: err.message });
  }
});

router.post('/driver/maintenance', authenticate, authorize('driver'), async (req, res) => {
  try {
    const { type, description, cost } = req.body;
    const newLog = await MockDB.Maintenance.create({
      driverId: req.userId,
      type,
      description,
      cost: parseFloat(cost) || 0,
      timestamp: new Date()
    });
    res.json(newLog);
  } catch (err) {
    res.status(500).json({ message: 'Error creating maintenance log', error: err.message });
  }
});

// Search drivers
router.get('/search/available', async (req, res) => {
  try {
    const drivers = await User.find({
      role: 'driver',
      isAvailable: true,
      isActive: true,
    }).select('-password').sort({ rating: -1 });

    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

export default router;
