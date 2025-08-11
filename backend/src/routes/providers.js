import { Router } from 'express';
import Provider from '../models/Provider.js';
import Review from '../models/Review.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// List providers, optionally filter by category
router.get('/', async (req, res) => {
  try {
    const { category, q } = req.query;
    const filter = {};
    if (category) filter.categories = category;
    if (q) filter.$or = [
      { displayName: new RegExp(q, 'i') },
      { description: new RegExp(q, 'i') },
      { location: new RegExp(q, 'i') }
    ];
    const providers = await Provider.find(filter).sort({ averageRating: -1 }).limit(100);
    res.json(providers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get provider by id with reviews summary
router.get('/:id', async (req, res) => {
  try {
    const provider = await Provider.findById(req.params.id);
    if (!provider) return res.status(404).json({ message: 'Not found' });

    const reviews = await Review.find({ provider: provider._id }).sort({ createdAt: -1 }).limit(50);
    res.json({ provider, reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create or update own provider profile
router.post('/me', authenticate, requireRole('provider'), async (req, res) => {
  try {
    const { photoUrl, displayName, categories, description, basePrice, location } = req.body;

    let provider = await Provider.findOne({ user: req.user.id });
    if (!provider) {
      provider = await Provider.create({
        user: req.user.id,
        photoUrl: photoUrl || '',
        displayName: displayName || 'My Profile',
        categories: categories || [],
        description: description || '',
        basePrice: basePrice || 0,
        location: location || ''
      });
    } else {
      provider.photoUrl = photoUrl ?? provider.photoUrl;
      provider.displayName = displayName ?? provider.displayName;
      provider.categories = categories ?? provider.categories;
      provider.description = description ?? provider.description;
      provider.basePrice = basePrice ?? provider.basePrice;
      provider.location = location ?? provider.location;
      await provider.save();
    }

    res.json(provider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get own provider profile
router.get('/me/profile', authenticate, requireRole('provider'), async (req, res) => {
  const provider = await Provider.findOne({ user: req.user.id });
  if (!provider) return res.status(404).json({ message: 'Profile not found' });
  res.json(provider);
});

// Update availability slots
router.post('/me/availability', authenticate, requireRole('provider'), async (req, res) => {
  try {
    const { availabilitySlots } = req.body; // array of ISO strings
    if (!Array.isArray(availabilitySlots)) return res.status(400).json({ message: 'Invalid slots' });
    const provider = await Provider.findOne({ user: req.user.id });
    if (!provider) return res.status(404).json({ message: 'Profile not found' });
    provider.availabilitySlots = availabilitySlots;
    await provider.save();
    res.json(provider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;