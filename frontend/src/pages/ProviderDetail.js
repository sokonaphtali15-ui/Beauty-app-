import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock, FaCalendarAlt } from 'react-icons/fa';
import { AuthContext } from '../contexts/AuthContext';
import axios from 'axios';
import './ProviderDetail.css';

const ProviderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);
  
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    fetchProvider();
    fetchReviews();
  }, [id]);

  const fetchProvider = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/providers/${id}`);
      setProvider(response.data);
    } catch (err) {
      setError('Failed to fetch provider details');
      console.error('Error fetching provider:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/provider/${id}`);
      setReviews(response.data);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setShowBookingForm(true);
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    
    if (!selectedService || !selectedDate || !selectedTime) {
      return;
    }

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/providers/${id}` } });
      return;
    }

    try {
      setBookingLoading(true);
      
      const appointmentDateTime = new Date(`${selectedDate}T${selectedTime}`);
      
      const bookingData = {
        serviceId: selectedService._id,
        providerId: id,
        appointmentDate: appointmentDateTime,
        duration: selectedService.duration,
        price: selectedService.price
      };

      await axios.post('/api/bookings', bookingData);
      
      // Reset form and show success
      setShowBookingForm(false);
      setSelectedService(null);
      setSelectedDate('');
      setSelectedTime('');
      
      // Redirect to bookings page
      navigate('/bookings');
      
    } catch (err) {
      console.error('Error creating booking:', err);
      alert('Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const getAvailableTimeSlots = () => {
    if (!provider || !provider.availability) return [];
    
    const slots = [];
    const startHour = 9; // 9 AM
    const endHour = 18; // 6 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
    
    return slots;
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading provider details...</div>
        </div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-danger">{error || 'Provider not found'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="provider-header">
          <div className="provider-main-info">
            <div className="provider-image-large">
              {provider.photos && provider.photos.length > 0 ? (
                <img src={provider.photos[0]} alt={provider.businessName} />
              ) : (
                <div className="provider-placeholder-large">
                  <span>{provider.businessName.charAt(0)}</span>
                </div>
              )}
            </div>
            
            <div className="provider-header-details">
              <h1>{provider.businessName}</h1>
              
              {provider.rating && (
                <div className="provider-rating-large">
                  <FaStar className="star-icon" />
                  <span className="rating-score">{provider.rating.average.toFixed(1)}</span>
                  <span className="rating-count">({provider.rating.count} reviews)</span>
                </div>
              )}
              
              <p className="provider-description-large">{provider.description}</p>
              
              <div className="provider-contact">
                {provider.location && (
                  <div className="contact-item">
                    <FaMapMarkerAlt />
                    <span>{provider.location}</span>
                  </div>
                )}
                
                {provider.phone && (
                  <div className="contact-item">
                    <FaPhone />
                    <span>{provider.phone}</span>
                  </div>
                )}
                
                {provider.email && (
                  <div className="contact-item">
                    <FaEnvelope />
                    <span>{provider.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="provider-content">
          <div className="services-section">
            <h2>Services Offered</h2>
            <div className="services-grid">
              {provider.services.map(service => (
                <div key={service._id} className="service-card">
                  <div className="service-header">
                    <h3>{service.name}</h3>
                    <span className="service-price">${service.price}</span>
                  </div>
                  <p className="service-description">{service.description}</p>
                  <div className="service-details">
                    <span className="service-duration">
                      <FaClock /> {service.duration} min
                    </span>
                    <span className="service-category">{service.category}</span>
                  </div>
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleServiceSelect(service)}
                  >
                    Book Now
                  </button>
                </div>
              ))}
            </div>
          </div>

          {showBookingForm && selectedService && (
            <div className="booking-form-overlay">
              <div className="booking-form-modal">
                <div className="modal-header">
                  <h3>Book Appointment</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowBookingForm(false)}
                  >
                    ×
                  </button>
                </div>
                
                <form onSubmit={handleBooking} className="booking-form">
                  <div className="form-group">
                    <label>Service</label>
                    <div className="selected-service">
                      <strong>{selectedService.name}</strong> - ${selectedService.price}
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="appointmentDate">Date</label>
                    <input
                      type="date"
                      id="appointmentDate"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                      className="form-control"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="appointmentTime">Time</label>
                    <select
                      id="appointmentTime"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      required
                      className="form-control"
                    >
                      <option value="">Select time</option>
                      {getAvailableTimeSlots().map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-actions">
                    <button 
                      type="button" 
                      className="btn btn-outline"
                      onClick={() => setShowBookingForm(false)}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={bookingLoading}
                    >
                      {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="reviews-section">
            <h2>Reviews & Ratings</h2>
            {reviews.length === 0 ? (
              <p className="no-reviews">No reviews yet. Be the first to review this provider!</p>
            ) : (
              <div className="reviews-list">
                {reviews.map(review => (
                  <div key={review._id} className="review-card">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <strong>{review.user.name}</strong>
                        <div className="review-rating">
                          {[...Array(5)].map((_, i) => (
                            <FaStar 
                              key={i} 
                              className={i < review.rating ? 'star-filled' : 'star-empty'} 
                            />
                          ))}
                        </div>
                      </div>
                      <span className="review-date">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="review-comment">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetail;