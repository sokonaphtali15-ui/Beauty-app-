const express = require('express');
const { body, validationResult } = require('express-validator');
const Service = require('../models/Service');
const ServiceProvider = require('../models/ServiceProvider');
const { auth, isProvider } = require('../middleware/auth');

const router = express.Router();

// Get all services
router.get('/', async (req, res) => {
  try {
    const { category, provider } = req.query;
    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (provider) {
      query.provider = provider;
    }

    const services = await Service.find(query)
      .populate('provider', 'businessName location')
      .sort({ createdAt: -1 });

    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get service by ID
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('provider', 'businessName description location rating');

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new service
router.post('/', [
  auth,
  isProvider,
  body('name').trim().notEmpty(),
  body('category').isIn(['braiding', 'makeup', 'nails', 'hair', 'skincare', 'massage', 'other']),
  body('description').trim().notEmpty(),
  body('price').isNumeric().isFloat({ min: 0 }),
  body('duration').isNumeric().isInt({ min: 15 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if provider profile exists
    const provider = await ServiceProvider.findOne({ user: req.user._id });
    if (!provider) {
      return res.status(400).json({ message: 'Provider profile not found' });
    }

    const serviceData = {
      ...req.body,
      provider: provider._id
    };

    const service = new Service(serviceData);
    await service.save();

    // Add service to provider's services array
    provider.services.push(service._id);
    await provider.save();

    res.status(201).json(service);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update service
router.put('/:id', [
  auth,
  isProvider,
  body('name').optional().trim().notEmpty(),
  body('category').optional().isIn(['braiding', 'makeup', 'nails', 'hair', 'skincare', 'massage', 'other']),
  body('description').optional().trim().notEmpty(),
  body('price').optional().isNumeric().isFloat({ min: 0 }),
  body('duration').optional().isNumeric().isInt({ min: 15 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check if user owns this service
    const provider = await ServiceProvider.findOne({ user: req.user._id });
    if (!provider || service.provider.toString() !== provider._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedService);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete service
router.delete('/:id', [auth, isProvider], async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check if user owns this service
    const provider = await ServiceProvider.findOne({ user: req.user._id });
    if (!provider || service.provider.toString() !== provider._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Service.findByIdAndDelete(req.params.id);

    // Remove service from provider's services array
    provider.services = provider.services.filter(s => s.toString() !== req.params.id);
    await provider.save();

    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get services by category
router.get('/category/:category', async (req, res) => {
  try {
    const services = await Service.find({ 
      category: req.params.category, 
      isActive: true 
    })
    .populate('provider', 'businessName location rating')
    .sort({ createdAt: -1 });

    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;