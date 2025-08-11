const express = require('express');
const { body, validationResult } = require('express-validator');
const ServiceProvider = require('../models/ServiceProvider');
const User = require('../models/User');
const { auth, isProvider } = require('../middleware/auth');

const router = express.Router();

// Get all service providers
router.get('/', async (req, res) => {
  try {
    const providers = await ServiceProvider.find()
      .populate('user', 'firstName lastName email')
      .populate('services', 'name category price duration')
      .sort({ 'rating.average': -1 });
    
    res.json(providers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get service provider by ID
router.get('/:id', async (req, res) => {
  try {
    const provider = await ServiceProvider.findById(req.params.id)
      .populate('user', 'firstName lastName email phone')
      .populate('services', 'name category price duration description')
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'firstName lastName'
        }
      });
    
    if (!provider) {
      return res.status(404).json({ message: 'Service provider not found' });
    }
    
    res.json(provider);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create service provider profile
router.post('/', [
  auth,
  isProvider,
  body('businessName').trim().notEmpty(),
  body('description').trim().notEmpty(),
  body('location.address').optional().trim(),
  body('location.city').optional().trim(),
  body('location.state').optional().trim(),
  body('location.zipCode').optional().trim(),
  body('contactInfo.phone').optional().trim(),
  body('contactInfo.website').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if profile already exists
    const existingProfile = await ServiceProvider.findOne({ user: req.user._id });
    if (existingProfile) {
      return res.status(400).json({ message: 'Profile already exists' });
    }

    const providerData = {
      user: req.user._id,
      businessName: req.body.businessName,
      description: req.body.description,
      location: req.body.location || {},
      contactInfo: req.body.contactInfo || {}
    };

    const provider = new ServiceProvider(providerData);
    await provider.save();

    // Update user role
    await User.findByIdAndUpdate(req.user._id, { 
      role: 'provider', 
      isProvider: true 
    });

    res.status(201).json(provider);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update service provider profile
router.put('/:id', [
  auth,
  isProvider,
  body('businessName').optional().trim().notEmpty(),
  body('description').optional().trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const provider = await ServiceProvider.findById(req.params.id);
    if (!provider) {
      return res.status(404).json({ message: 'Service provider not found' });
    }

    // Check if user owns this profile
    if (provider.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedProvider = await ServiceProvider.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedProvider);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update availability
router.put('/:id/availability', [
  auth,
  isProvider
], async (req, res) => {
  try {
    const provider = await ServiceProvider.findById(req.params.id);
    if (!provider) {
      return res.status(404).json({ message: 'Service provider not found' });
    }

    if (provider.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    provider.availability = req.body.availability;
    await provider.save();

    res.json(provider);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;