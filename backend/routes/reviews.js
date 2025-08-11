const express = require('express');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const ServiceProvider = require('../models/ServiceProvider');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get reviews for a provider
router.get('/provider/:providerId', async (req, res) => {
  try {
    const reviews = await Review.find({ provider: req.params.providerId })
      .populate('user', 'firstName lastName')
      .populate('service', 'name')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's reviews
router.get('/user', auth, async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('provider', 'businessName')
      .populate('service', 'name')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new review
router.post('/', [
  auth,
  body('providerId').notEmpty(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 500 }),
  body('serviceId').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { providerId, rating, comment, serviceId } = req.body;

    // Check if provider exists
    const provider = await ServiceProvider.findById(providerId);
    if (!provider) {
      return res.status(404).json({ message: 'Service provider not found' });
    }

    // Check if user has already reviewed this provider
    const existingReview = await Review.findOne({
      user: req.user._id,
      provider: providerId
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this provider' });
    }

    const review = new Review({
      user: req.user._id,
      provider: providerId,
      service: serviceId,
      rating,
      comment
    });

    await review.save();

    // Update provider's average rating
    const allReviews = await Review.find({ provider: providerId });
    const totalRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0);
    const averageRating = totalRating / allReviews.length;

    await ServiceProvider.findByIdAndUpdate(providerId, {
      'rating.average': Math.round(averageRating * 10) / 10,
      'rating.count': allReviews.length
    });

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'firstName lastName')
      .populate('provider', 'businessName')
      .populate('service', 'name');

    res.status(201).json(populatedReview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update review
router.put('/:id', [
  auth,
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rating, comment } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns this review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    review.rating = rating;
    if (comment !== undefined) {
      review.comment = comment;
    }

    await review.save();

    // Update provider's average rating
    const allReviews = await Review.find({ provider: review.provider });
    const totalRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0);
    const averageRating = totalRating / allReviews.length;

    await ServiceProvider.findByIdAndUpdate(review.provider, {
      'rating.average': Math.round(averageRating * 10) / 10,
      'rating.count': allReviews.length
    });

    const updatedReview = await Review.findById(review._id)
      .populate('user', 'firstName lastName')
      .populate('provider', 'businessName')
      .populate('service', 'name');

    res.json(updatedReview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete review
router.delete('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns this review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Review.findByIdAndDelete(req.params.id);

    // Update provider's average rating
    const allReviews = await Review.find({ provider: review.provider });
    if (allReviews.length > 0) {
      const totalRating = allReviews.reduce((sum, rev) => sum + rev.rating, 0);
      const averageRating = totalRating / allReviews.length;

      await ServiceProvider.findByIdAndUpdate(review.provider, {
        'rating.average': Math.round(averageRating * 10) / 10,
        'rating.count': allReviews.length
      });
    } else {
      await ServiceProvider.findByIdAndUpdate(review.provider, {
        'rating.average': 0,
        'rating.count': 0
      });
    }

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;