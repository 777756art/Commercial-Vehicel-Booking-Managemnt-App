import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import { MockDB } from '../mockDb.js';
import mongoose from 'mongoose';

const router = express.Router();

// Get all payments (admin)
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const payments = await Payment.find()
        .populate('payerId', 'name email')
        .populate('receiverId', 'name email')
        .populate('bookingId', 'vehicleType status')
        .sort({ createdAt: -1 });
      return res.json(payments);
    }
    // MockDB fallback
    const payments = await MockDB.Payment.find({});
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get user's payments
router.get('/user/my-payments', authenticate, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const payments = await Payment.find({
        $or: [{ payerId: req.userId }, { receiverId: req.userId }],
      })
        .populate('payerId', 'name email')
        .populate('receiverId', 'name email')
        .populate('bookingId', 'vehicleType status')
        .sort({ createdAt: -1 });
      return res.json(payments);
    }
    // MockDB fallback
    const payments = await MockDB.Payment.find({ payerId: req.userId });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Create payment
router.post('/', authenticate, async (req, res) => {
  try {
    const { bookingId, amount, type, paymentMethod } = req.body;

    if (mongoose.connection.readyState === 1) {
      const booking = await Booking.findById(bookingId);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      const payment = new Payment({
        bookingId,
        payerId: req.userId,
        receiverId: type === 'earnings' ? booking.driverId : undefined,
        amount,
        type,
        paymentMethod,
        status: 'completed',
        processedAt: new Date(),
      });

      await payment.save();

      if (type === 'booking_payment') {
        booking.paymentStatus = 'completed';
        await booking.save();
      }

      await payment.populate('payerId', 'name email');
      await payment.populate('receiverId', 'name email');

      return res.status(201).json({
        message: 'Payment processed successfully',
        payment,
      });
    }

    // MockDB fallback
    const payment = await MockDB.Payment.create({
      bookingId,
      payerId: req.userId,
      amount,
      type,
      paymentMethod,
      status: 'completed',
      processedAt: new Date(),
    });

    res.status(201).json({
      message: 'Payment processed successfully',
      payment,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Process refund
router.post('/:bookingId/refund', authenticate, async (req, res) => {
  try {
    const { amount, reason } = req.body;

    if (mongoose.connection.readyState === 1) {
      const booking = await Booking.findById(req.params.bookingId);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      const payment = new Payment({
        bookingId: req.params.bookingId,
        payerId: booking.customerId,
        amount,
        type: 'refund',
        status: 'completed',
        notes: reason,
        processedAt: new Date(),
      });

      await payment.save();
      return res.status(201).json({ message: 'Refund processed', payment });
    }

    // MockDB fallback
    const payment = await MockDB.Payment.create({
      bookingId: req.params.bookingId,
      amount,
      type: 'refund',
      status: 'completed',
      notes: reason,
    });

    res.status(201).json({ message: 'Refund processed', payment });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get payment by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const payment = await Payment.findById(req.params.id)
        .populate('payerId', 'name email')
        .populate('receiverId', 'name email')
        .populate('bookingId');

      if (!payment) {
        return res.status(404).json({ message: 'Payment not found' });
      }
      return res.json(payment);
    }

    // MockDB — no findById exists, just return empty
    res.status(404).json({ message: 'Payment not found' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

export default router;
