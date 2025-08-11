import React, { useState, useEffect, useContext } from 'react';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaUser, FaStar } from 'react-icons/fa';
import { AuthContext } from '../contexts/AuthContext';
import axios from 'axios';
import './Bookings.css';

const Bookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [reviews, setReviews] = useState({});

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/bookings/user');
      setBookings(response.data);
    } catch (err) {
      setError('Failed to fetch bookings');
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await axios.patch(`/api/bookings/${bookingId}`, { status: 'cancelled' });
      fetchBookings(); // Refresh the list
    } catch (err) {
      console.error('Error cancelling booking:', err);
      alert('Failed to cancel booking. Please try again.');
    }
  };

  const handleReview = async (bookingId, rating, comment) => {
    try {
      const reviewData = {
        providerId: bookings.find(b => b._id === bookingId).provider._id,
        rating,
        comment
      };

      await axios.post('/api/reviews', reviewData);
      
      // Update local state to show review was submitted
      setReviews(prev => ({
        ...prev,
        [bookingId]: { rating, comment }
      }));
      
      alert('Review submitted successfully!');
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Failed to submit review. Please try again.');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'confirmed': { class: 'status-confirmed', text: 'Confirmed' },
      'completed': { class: 'status-completed', text: 'Completed' },
      'cancelled': { class: 'status-cancelled', text: 'Cancelled' },
      'pending': { class: 'status-pending', text: 'Pending' }
    };

    const config = statusConfig[status] || statusConfig['pending'];
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  const filteredBookings = bookings.filter(booking => {
    const now = new Date();
    const appointmentDate = new Date(booking.appointmentDate);
    
    if (activeTab === 'upcoming') {
      return appointmentDate > now && booking.status !== 'cancelled';
    } else if (activeTab === 'past') {
      return appointmentDate <= now || booking.status === 'completed';
    } else if (activeTab === 'cancelled') {
      return booking.status === 'cancelled';
    }
    return true;
  });

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading your bookings...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-danger">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>My Bookings</h1>
          <p>Manage your beauty service appointments</p>
        </div>

        <div className="bookings-tabs">
          <button
            className={`tab-button ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming ({bookings.filter(b => new Date(b.appointmentDate) > new Date() && b.status !== 'cancelled').length})
          </button>
          <button
            className={`tab-button ${activeTab === 'past' ? 'active' : ''}`}
            onClick={() => setActiveTab('past')}
          >
            Past ({bookings.filter(b => new Date(b.appointmentDate) <= new Date() || b.status === 'completed').length})
          </button>
          <button
            className={`tab-button ${activeTab === 'cancelled' ? 'active' : ''}`}
            onClick={() => setActiveTab('cancelled')}
          >
            Cancelled ({bookings.filter(b => b.status === 'cancelled').length})
          </button>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="empty-state">
            <p>No {activeTab} bookings found.</p>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map(booking => {
              const { date, time } = formatDateTime(booking.appointmentDate);
              const isPast = new Date(booking.appointmentDate) <= new Date();
              const canReview = isPast && booking.status === 'completed' && !reviews[booking._id];
              
              return (
                <div key={booking._id} className="booking-card">
                  <div className="booking-header">
                    <div className="booking-service">
                      <h3>{booking.service.name}</h3>
                      <span className="service-category">{booking.service.category}</span>
                    </div>
                    <div className="booking-status">
                      {getStatusBadge(booking.status)}
                    </div>
                  </div>

                  <div className="booking-details">
                    <div className="detail-row">
                      <div className="detail-item">
                        <FaCalendarAlt />
                        <span>{date}</span>
                      </div>
                      <div className="detail-item">
                        <FaClock />
                        <span>{time}</span>
                      </div>
                      <div className="detail-item">
                        <FaUser />
                        <span>{booking.provider.businessName}</span>
                      </div>
                      {booking.provider.location && (
                        <div className="detail-item">
                          <FaMapMarkerAlt />
                          <span>{booking.provider.location}</span>
                        </div>
                      )}
                    </div>

                    <div className="booking-price">
                      <strong>Total: ${booking.price}</strong>
                      <span className="duration">Duration: {booking.duration} min</span>
                    </div>
                  </div>

                  <div className="booking-actions">
                    {activeTab === 'upcoming' && booking.status === 'confirmed' && (
                      <button
                        className="btn btn-outline btn-danger"
                        onClick={() => handleCancelBooking(booking._id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                    
                    {canReview && (
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          const rating = prompt('Rate this service (1-5 stars):');
                          const comment = prompt('Leave a comment (optional):');
                          
                          if (rating && !isNaN(rating) && rating >= 1 && rating <= 5) {
                            handleReview(booking._id, parseInt(rating), comment || '');
                          }
                        }}
                      >
                        Leave Review
                      </button>
                    )}
                    
                    {reviews[booking._id] && (
                      <div className="review-submitted">
                        <FaStar className="star-icon" />
                        <span>Review submitted: {reviews[booking._id].rating}/5 stars</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;