const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const ServiceProvider = require('../models/ServiceProvider');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get user's bookings
router.get('/user', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('service', 'name price duration')
      .populate('provider', 'businessName')
      .sort({ appointmentDate: 1 });

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get provider's bookings
router.get('/provider', auth, async (req, res) => {
  try {
    const provider = await ServiceProvider.findOne({ user: req.user._id });
    if (!provider) {
      return res.status(400).json({ message: 'Provider profile not found' });
    }

    const bookings = await Booking.find({ provider: provider._id })
      .populate('user', 'firstName lastName email phone')
      .populate('service', 'name price duration')
      .sort({ appointmentDate: 1 });

    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new booking
router.post('/', [
  auth,
  body('serviceId').notEmpty(),
  body('appointmentDate').isISO8601(),
  body('appointmentTime').notEmpty(),
  body('notes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { serviceId, appointmentDate, appointmentTime, notes } = req.body;

    // Get service details
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check if service is active
    if (!service.isActive) {
      return res.status(400).json({ message: 'Service is not available' });
    }

    // Check if appointment date is in the future
    const appointmentDateTime = new Date(`${appointmentDate}T${appointmentTime}`);
    if (appointmentDateTime <= new Date()) {
      return res.status(400).json({ message: 'Appointment date must be in the future' });
    }

    // Check for booking conflicts
    const existingBooking = await Booking.findOne({
      provider: service.provider,
      appointmentDate: appointmentDate,
      appointmentTime: appointmentTime,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'Time slot is already booked' });
    }

    const booking = new Booking({
      user: req.user._id,
      service: serviceId,
      provider: service.provider,
      appointmentDate,
      appointmentTime,
      duration: service.duration,
      totalPrice: service.price,
      notes
    });

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('service', 'name price duration')
      .populate('provider', 'businessName');

    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status
router.put('/:id/status', [
  auth,
  body('status').isIn(['pending', 'confirmed', 'completed', 'cancelled'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to update this booking
    const provider = await ServiceProvider.findOne({ user: req.user._id });
    const isProvider = provider && booking.provider.toString() === provider._id.toString();
    const isUser = booking.user.toString() === req.user._id.toString();

    if (!isProvider && !isUser) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Only providers can confirm or complete bookings
    if ((status === 'confirmed' || status === 'completed') && !isProvider) {
      return res.status(403).json({ message: 'Only providers can confirm or complete bookings' });
    }

    // Only users can cancel their own bookings
    if (status === 'cancelled' && !isUser) {
      return res.status(403).json({ message: 'Only users can cancel their own bookings' });
    }

    booking.status = status;
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('service', 'name price duration')
      .populate('provider', 'businessName')
      .populate('user', 'firstName lastName');

    res.json(updatedBooking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service', 'name price duration description')
      .populate('provider', 'businessName location')
      .populate('user', 'firstName lastName email phone');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to view this booking
    const provider = await ServiceProvider.findOne({ user: req.user._id });
    const isProvider = provider && booking.provider.toString() === provider._id.toString();
    const isUser = booking.user.toString() === req.user._id.toString();

    if (!isProvider && !isUser) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;