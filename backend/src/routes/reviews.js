import { Router } from 'express';
import Review from '../models/Review.js';
import Provider from '../models/Provider.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Post a review for a provider
router.post('/', authenticate, async (req, res) => {
  try {
    const { providerId, rating, comment } = req.body;
    if (!providerId || !rating) return res.status(400).json({ message: 'Missing fields' });

    const provider = await Provider.findById(providerId);
    if (!provider) return res.status(404).json({ message: 'Provider not found' });

    const review = await Review.create({ user: req.user.id, provider: provider._id, rating, comment: comment || '' });

    // Update provider aggregates
    const agg = await Review.aggregate([
      { $match: { provider: provider._id } },
      { $group: { _id: '$provider', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);
    if (agg.length) {
      provider.averageRating = Math.round(agg[0].avg * 10) / 10;
      provider.totalReviews = agg[0].count;
      await provider.save();
    }

    res.status(201).json(review);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// List reviews for a provider
router.get('/provider/:id', async (req, res) => {
  try {
    const reviews = await Review.find({ provider: req.params.id }).sort({ createdAt: -1 }).limit(100);
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;