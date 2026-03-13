import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { MockDB } from '../mockDb.js';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';

const router = express.Router();

// Server-Sent Events clients
let clients = [];

// SSE stream endpoint
router.get('/stream', authenticate, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.flushHeaders();

    const client = { id: req.userId, role: req.userRole, res };
    clients.push(client);

    // Send initial connected message
    res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Connected to notification stream' })}\n\n`);

    req.on('close', () => {
        clients = clients.filter(c => c.id !== req.userId);
    });
});

// Broadcast notification to specific user or all
export const broadcastNotification = (userId, notification) => {
    const targetClients = userId ? clients.filter(c => c.id === userId) : clients;
    targetClients.forEach(c => {
        c.res.write(`data: ${JSON.stringify(notification)}\n\n`);
    });
};

// Get analytics stats
router.get('/stats', authenticate, async (req, res) => {
    try {
        const isMongoConnected = mongoose.connection.readyState === 1;

        let bookings = [];
        if (isMongoConnected) {
            bookings = await Booking.find({});
        } else {
            bookings = await MockDB.Booking.find({});
        }

        const payments = await MockDB.Payment.find({});
        const users = MockDB ? (await MockDB.User.find ? await MockDB.User.find({}) : []) : [];

        // Bookings by status
        const bookingsByStatus = {
            pending: bookings.filter(b => b.status === 'pending').length,
            accepted: bookings.filter(b => b.status === 'accepted').length,
            completed: bookings.filter(b => b.status === 'completed').length,
            cancelled: bookings.filter(b => b.status === 'cancelled').length,
        };

        // Revenue by vehicle type
        const revenueByVehicle = {};
        bookings.forEach(b => {
            if (!revenueByVehicle[b.vehicleType]) revenueByVehicle[b.vehicleType] = 0;
            revenueByVehicle[b.vehicleType] += b.finalPrice || b.estimatedPrice || 0;
        });

        // Daily bookings (last 7 days)
        // Daily stats (last 7 days)
        const now = new Date();
        const dailyStats = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(now);
            d.setDate(d.getDate() - (6 - i));
            const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });

            const dayBookings = bookings.filter(b => {
                const bd = new Date(b.createdAt);
                return bd.toDateString() === d.toDateString();
            });

            const count = dayBookings.length;
            const revenue = dayBookings.reduce((sum, b) => sum + (b.finalPrice || b.estimatedPrice || 0), 0);

            return { day: dayStr, bookings: count, revenue };
        });

        const totalRevenue = bookings.reduce((sum, b) => sum + (b.finalPrice || b.estimatedPrice || 0), 0);

        res.json({
            totalBookings: bookings.length,
            totalUsers: users.length,
            totalRevenue,
            bookingsByStatus,
            revenueByVehicle: Object.entries(revenueByVehicle).map(([name, value]) => ({ name, value })),
            dailyStats,
        });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching stats', error: err.message });
    }
});

// Get system health metrics
router.get('/health', authenticate, (req, res) => {
    // Simulated health data
    res.json({
        cpu: 30 + Math.floor(Math.random() * 20) + '%',
        memory: 50 + Math.floor(Math.random() * 15) + '%',
        uptime: '99.9%',
        apiResponse: (150 + Math.floor(Math.random() * 100)) + 'ms',
        serverStatus: 'Healthy',
        dbStatus: 'Connected'
    });
});

// Get recent activity
router.get('/activity', authenticate, async (req, res) => {
    try {
        if (req.userRole !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        const activities = await MockDB.Activity.find(30);
        res.json(activities);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching activity', error: err.message });
    }
});

// Helper to log and broadcast platform activity
export const logActivity = async (type, message, userId = null) => {
    const activity = await MockDB.Activity.create({ type, message, userId });
    broadcastNotification(null, { type: 'platform_activity', activity });
    return activity;
};

// Tracking simulation endpoint
router.get('/track/:bookingId', authenticate, async (req, res) => {
    // Simulate driver coordinates (circular route around a base location)
    const baseLat = 17.385044; // Hyderabad
    const baseLng = 78.486671;
    const t = (Date.now() / 30000) % (2 * Math.PI); // slow circular motion
    const driverLat = baseLat + 0.01 * Math.sin(t);
    const driverLng = baseLng + 0.01 * Math.cos(t);
    const eta = Math.max(1, Math.round((1 - (t / (2 * Math.PI))) * 30));

    res.json({
        bookingId: req.params.bookingId,
        driverLocation: { lat: driverLat, lng: driverLng },
        driverName: 'Mike Driver',
        vehicleType: 'Truck',
        eta,
        status: 'en_route',
    });
});

export default router;
