import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { MockDB } from '../mockDb.js';
import { broadcastNotification, logActivity } from './live.js';

const router = express.Router();

// Get messages for a booking
router.get('/:bookingId', authenticate, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const messages = await MockDB.Chat.find({ bookingId });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching messages', error: err.message });
    }
});

// Send a message
router.post('/:bookingId', authenticate, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { text } = req.body;

        if (!text) return res.status(400).json({ message: 'Message text required' });

        const msg = await MockDB.Chat.create({
            bookingId,
            senderId: req.userId,
            senderRole: req.userRole,
            text,
        });

        // Fetch booking to find recipients
        const booking = await MockDB.Booking.findById(bookingId);
        if (booking) {
            // Notify the other party (customer <-> driver)
            if (req.userRole === 'customer' && booking.driverId) {
                broadcastNotification(booking.driverId, {
                    type: 'chat_message',
                    bookingId,
                    message: msg,
                });
            } else if (req.userRole === 'driver' && booking.customerId) {
                broadcastNotification(booking.customerId, {
                    type: 'chat_message',
                    bookingId,
                    message: msg,
                });
            }

            // If admin is sending, notify both customer and driver
            if (req.userRole === 'admin') {
                if (booking.customerId) {
                    broadcastNotification(booking.customerId, {
                        type: 'chat_message',
                        bookingId,
                        message: msg,
                    });
                }
                if (booking.driverId) {
                    broadcastNotification(booking.driverId, {
                        type: 'chat_message',
                        bookingId,
                        message: msg,
                    });
                }
            }
        }

        await logActivity('chat', `New message in booking #${bookingId} from ${req.userRole}`);

        res.status(201).json(msg);
    } catch (err) {
        res.status(500).json({ message: 'Error sending message', error: err.message });
    }
});

export default router;
