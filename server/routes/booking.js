import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import Booking from '../models/Booking.js';
import { logActivity, broadcastNotification } from './live.js';
import User from '../models/User.js';

import { MockDB } from '../mockDb.js';
import mongoose from 'mongoose';

const router = express.Router();

// Helper: post a system chat message automatically
const postSystemChat = async (bookingId, text) => {
  await MockDB.Chat.create({
    bookingId,
    senderId: 'system',
    senderRole: 'system',
    text,
  });
};

// Helper: generate a 4-digit OTP
const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

const getBookingModel = () => {
  return (mongoose.connection.readyState === 1) ? Booking : MockDB.Booking;
};

// Get all bookings (for admin)
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await Booking.find()
        .populate('customerId', 'name email phone')
        .populate('driverId', 'name email phone rating')
        .sort({ createdAt: -1 });
      return res.json(bookings);
    }
    // MockDB: enrich with customer + driver user data
    const rawBookings = await MockDB.Booking.find({});
    const enriched = await Promise.all(rawBookings.map(async (b) => {
      let customerInfo = null;
      let driverInfo = null;
      if (b.customerId) {
        const customer = await MockDB.User.findById(b.customerId);
        if (customer) customerInfo = { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone };
      }
      if (b.driverId) {
        const driver = await MockDB.User.findById(b.driverId);
        if (driver) driverInfo = { id: driver.id, name: driver.name, email: driver.email, phone: driver.phone, rating: driver.rating };
      }
      return { ...b, customerId: customerInfo, driverId: driverInfo };
    }));
    enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get customer's bookings
router.get('/customer/my-bookings', authenticate, authorize('customer'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await Booking.find({ customerId: req.userId })
        .populate('driverId', 'name email phone rating')
        .sort({ createdAt: -1 });
      return res.json(bookings);
    }
    // MockDB: enrich with driver user data
    const rawBookings = await MockDB.Booking.find({ customerId: req.userId });
    const enriched = await Promise.all(rawBookings.map(async (b) => {
      let driverInfo = null;
      if (b.driverId) {
        const driver = await MockDB.User.findById(b.driverId);
        if (driver) {
          driverInfo = { id: driver.id, name: driver.name, phone: driver.phone, rating: driver.rating };
        }
      }
      return { ...b, driverId: driverInfo };
    }));
    // Sort newest first
    enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get driver's bookings
router.get('/driver/my-bookings', authenticate, authorize('driver'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await Booking.find({ driverId: req.userId })
        .populate('customerId', 'name email phone')
        .sort({ createdAt: -1 });
      return res.json(bookings);
    }
    // MockDB: enrich with customer user data
    const rawBookings = await MockDB.Booking.find({ driverId: req.userId });
    const enriched = await Promise.all(rawBookings.map(async (b) => {
      let customerInfo = null;
      if (b.customerId) {
        const customer = await MockDB.User.findById(b.customerId);
        if (customer) customerInfo = { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone };
      }
      return { ...b, customerId: customerInfo };
    }));
    enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get pending bookings for driver
router.get('/driver/pending', authenticate, authorize('driver'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bookings = await Booking.find({ status: 'pending', driverId: null })
        .populate('customerId', 'name email phone')
        .sort({ createdAt: -1 });
      return res.json(bookings);
    }
    // MockDB fallback — return all pending bookings without a driver assigned
    const all = await MockDB.Booking.find({ status: 'pending' });
    const pending = all.filter(b => !b.driverId);
    res.json(pending);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create booking
router.post('/', authenticate, authorize('customer'), async (req, res) => {
  try {
    const {
      vehicleType,
      pickupLocation,
      dropoffLocation,
      pickupDate,
      returnDate,
      bookingType,
      specialRequirements,
      estimatedPrice,
      paymentMethod,
    } = req.body;

    const BookingModel = getBookingModel();
    let booking;

    if (mongoose.connection.readyState === 1) {
      booking = new Booking({
        customerId: req.userId,
        vehicleType,
        pickupLocation,
        dropoffLocation,
        pickupDate: new Date(pickupDate),
        returnDate: new Date(returnDate),
        bookingType,
        specialRequirements,
        estimatedPrice,
        paymentMethod,
        status: 'pending',
      });
      await booking.save();
      await booking.populate('customerId', 'name email phone');
    } else {
      booking = await MockDB.Booking.create({
        customerId: req.userId,
        vehicleType,
        pickupLocation,
        dropoffLocation,
        pickupDate: new Date(pickupDate),
        returnDate: new Date(returnDate),
        bookingType,
        specialRequirements,
        estimatedPrice,
        paymentMethod,
      });
    }

    await logActivity('booking', `New booking #${booking.id || booking._id} created`);

    // Simulate broadcasting to drivers
    broadcastNotification(null, {
      type: 'driver_alert',
      message: `New ${vehicleType} request from ${pickupLocation}`,
      bookingId: booking.id || booking._id
    });

    res.status(201).json({
      message: 'Booking created successfully',
      booking,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Accept booking (driver)
router.patch('/:id/accept', authenticate, authorize('driver'), async (req, res) => {
  try {
    // Try MockDB first (local mode)
    let booking = await MockDB.Booking.findById(req.params.id);
    let isMongoose = false;
    if (!booking && mongoose.connection.readyState === 1) {
      booking = await Booking.findById(req.params.id);
      isMongoose = true;
    }

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Booking cannot be accepted' });
    }

    const bookingId = booking.id || booking._id?.toString();

    if (isMongoose) {
      booking.driverId = req.userId;
      booking.status = 'accepted';
      await booking.save();
      await booking.populate('customerId', 'name email phone');
      await booking.populate('driverId', 'name email phone');
    } else {
      await MockDB.Booking.findByIdAndUpdate(bookingId, { driverId: req.userId, status: 'accepted' });
      booking = await MockDB.Booking.findById(bookingId);
    }

    // 🟢 Auto system chat: driver accepted
    const driver = await MockDB.User.findById(req.userId);
    const driverName = driver?.name || 'Your driver';
    await postSystemChat(bookingId,
      `✅ ${driverName} has accepted your booking! You can now chat directly with your driver.`);

    res.json({ message: 'Booking accepted', booking });

    // Simulate SMS to Customer
    const trackingLink = `http://localhost:5173/tracking/${bookingId}`;
    broadcastNotification(booking.customerId, {
      type: 'sms_received',
      title: 'SMS FROM VEHICLEHUB',
      message: `${driverName} has accepted! Track here: ${trackingLink}`,
      link: `/tracking/${bookingId}`
    });

    await logActivity('notification', `SMS tracking link sent to Customer for booking #${bookingId}`);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Start trip — driver triggers this, generates OTP for customer
router.patch('/:id/start', authenticate, authorize('driver'), async (req, res) => {
  try {
    let booking = await MockDB.Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'accepted') return res.status(400).json({ message: 'Trip cannot be started' });

    const otp = generateOTP();
    const bookingId = booking.id || booking._id?.toString();

    // Save OTP in booking
    await MockDB.Booking.findByIdAndUpdate(bookingId, { otp, status: 'in_progress' });

    // 🟡 Auto system chat: trip starting with OTP
    await postSystemChat(bookingId,
      `🚀 Trip is starting! Your OTP to confirm pickup is: **${otp}** — Share this with your driver to verify.`);
    await postSystemChat(bookingId,
      `🔐 Driver: Please ask the customer for their OTP and enter it to confirm trip start.`);

    // Notify customer via SSE
    broadcastNotification(booking.customerId, {
      type: 'trip_starting',
      title: '🚀 Trip Starting!',
      message: `Your driver is ready! OTP: ${otp}. Share it to confirm pickup.`,
      otp,
      bookingId,
    });

    await logActivity('trip', `Trip started for booking #${bookingId} — OTP generated`);
    res.json({ message: 'Trip starting, OTP sent to customer', otp, bookingId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Verify OTP — driver submits OTP received from customer
router.patch('/:id/verify-otp', authenticate, authorize('driver'), async (req, res) => {
  try {
    const { otp } = req.body;
    let booking = await MockDB.Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const bookingId = booking.id || booking._id?.toString();

    if (booking.otp !== otp) {
      return res.status(400).json({ message: '❌ Incorrect OTP. Please try again.' });
    }

    await MockDB.Booking.findByIdAndUpdate(bookingId, { otp: null, otpVerified: true });

    // ✅ Auto system chat: OTP verified, trip confirmed
    await postSystemChat(bookingId,
      `✅ OTP verified! Your trip has officially started. Have a safe journey! 🛣️`);

    broadcastNotification(booking.customerId, {
      type: 'trip_confirmed',
      title: '✅ Trip Confirmed!',
      message: 'OTP verified. Your trip is now underway. Stay safe!',
      bookingId,
    });

    await logActivity('trip', `OTP verified for booking #${bookingId} — Trip confirmed`);
    res.json({ message: 'OTP verified! Trip is now in progress.', bookingId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Decline booking (driver)
router.patch('/:id/decline', authenticate, authorize('driver'), async (req, res) => {
  try {
    const { reason } = req.body;
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = 'rejected';
    booking.declineReason = reason;
    await booking.save();

    res.json({
      message: 'Booking declined',
      booking,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Complete booking
router.patch('/:id/complete', authenticate, async (req, res) => {
  try {
    // Try MockDB first (local mode)
    let booking = await MockDB.Booking.findById(req.params.id);
    let isMongoose = false;
    if (!booking && mongoose.connection.readyState === 1) {
      booking = await Booking.findById(req.params.id);
      isMongoose = true;
    }

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (!['accepted', 'in_progress'].includes(booking.status)) {
      return res.status(400).json({ message: 'Booking cannot be completed' });
    }

    const bookingId = booking.id || booking._id?.toString();
    const finalPrice = req.body.finalPrice || booking.estimatedPrice;

    if (isMongoose) {
      booking.status = 'completed';
      booking.finalPrice = finalPrice;
      await booking.save();
    } else {
      await MockDB.Booking.findByIdAndUpdate(bookingId, { status: 'completed', finalPrice });
      booking = await MockDB.Booking.findById(bookingId);
    }

    // 🏁 Auto system chat: trip ended
    await postSystemChat(bookingId,
      `🏁 Trip completed! Thank you for choosing VehicleHub. Total fare: $${finalPrice}. Please rate your experience.`);
    await postSystemChat(bookingId,
      `⭐ Don't forget to rate your driver! Your feedback helps improve our service.`);

    // Notify customer
    broadcastNotification(booking.customerId, {
      type: 'trip_completed',
      title: '🏁 Trip Completed!',
      message: `Your trip is done! Final fare: $${finalPrice}. Thank you for riding with VehicleHub!`,
      bookingId,
    });

    await logActivity('trip', `Trip completed for booking #${bookingId}`);
    res.json({ message: 'Booking completed', booking });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Cancel booking
router.patch('/:id/cancel', authenticate, async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({ message: 'Booking cannot be cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({
      message: 'Booking cancelled',
      booking,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get single booking
router.get('/:id', authenticate, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customerId', 'name email phone')
      .populate('driverId', 'name email phone rating');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

export default router;
