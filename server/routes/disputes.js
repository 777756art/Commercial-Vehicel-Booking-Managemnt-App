import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { MockDB } from '../mockDb.js';

const router = express.Router();

// Get all disputes
router.get('/', authenticate, async (req, res) => {
    try {
        if (req.userRole !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        const disputes = await MockDB.Dispute.find({});
        res.json(disputes);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching disputes', error: err.message });
    }
});

// Resolve a dispute
router.patch('/:id/resolve', authenticate, async (req, res) => {
    try {
        if (req.userRole !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }
        const dispute = await MockDB.Dispute.findByIdAndUpdate(req.params.id, { status: 'Resolved' });
        if (!dispute) {
            return res.status(404).json({ message: 'Dispute not found' });
        }
        res.json(dispute);
    } catch (err) {
        res.status(500).json({ message: 'Error resolving dispute', error: err.message });
    }
});

export default router;
