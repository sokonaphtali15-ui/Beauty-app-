import { Router } from 'express';
import Booking from '../models/Booking.js';
import Provider from '../models/Provider.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Create a booking
router.post('/', authenticate, async (req, res) => {
  try {
    const { providerId, scheduledAt, notes } = req.body;
    if (!providerId || !scheduledAt) return res.status(400).json({ message: 'Missing fields' });

    const provider = await Provider.findById(providerId);
    if (!provider) return res.status(404).json({ message: 'Provider not found' });

    const booking = await Booking.create({
      user: req.user.id,
      provider: provider._id,
      scheduledAt: new Date(scheduledAt),
      notes: notes || ''
    });

    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List current user's upcoming bookings
router.get('/me', authenticate, async (req, res) => {
  try {
    const now = new Date();
    const bookings = await Booking.find({ user: req.user.id, scheduledAt: { $gte: now } })
      .populate('provider')
      .sort({ scheduledAt: 1 });
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List provider's bookings
router.get('/provider/me', authenticate, requireRole('provider'), async (req, res) => {
  try {
    const now = new Date();
    const bookings = await Booking.find({ scheduledAt: { $gte: now } })
      .populate('provider')
      .populate('user')
      .where('provider')
      .in(await providerIdsForUser(req.user.id));
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

async function providerIdsForUser(userId) {
  const Provider = (await import('../models/Provider.js')).default;
  const p = await Provider.findOne({ user: userId });
  return p ? [p._id] : [];
}

export default router;