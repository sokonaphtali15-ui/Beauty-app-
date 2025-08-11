import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaEdit, FaSave, FaTimes, FaPlus, FaTrash, FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaGlobe } from 'react-icons/fa';
import axios from 'axios';
import './ProviderProfile.css';

const ProviderProfile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [services, setServices] = useState([]);
  const [showAddService, setShowAddService] = useState(false);
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: ''
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (user?.role !== 'provider') {
      navigate('/');
      return;
    }
    
    fetchProfile();
    fetchCategories();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`/api/providers/profile/${user._id}`);
      setProfile(response.data);
      setFormData({
        businessName: response.data.businessName || '',
        description: response.data.description || '',
        location: response.data.location || '',
        phone: response.data.phone || '',
        email: response.data.email || '',
        website: response.data.website || '',
        specialties: response.data.specialties || []
      });
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/services/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async () => {
    try {
      const response = await axios.put(`/api/providers/${profile._id}`, formData);
      setProfile(response.data);
      setEditing(false);
      // Update user context if needed
      if (response.data.user) {
        updateUser(response.data.user);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleAddService = async () => {
    try {
      const serviceData = {
        ...newService,
        providerId: profile._id,
        price: parseFloat(newService.price),
        duration: parseInt(newService.duration)
      };
      
      const response = await axios.post('/api/services', serviceData);
      setServices([...services, response.data]);
      setNewService({
        name: '',
        description: '',
        price: '',
        duration: '',
        category: ''
      });
      setShowAddService(false);
    } catch (error) {
      console.error('Error adding service:', error);
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await axios.delete(`/api/services/${serviceId}`);
        setServices(services.filter(service => service._id !== serviceId));
      } catch (error) {
        console.error('Error deleting service:', error);
      }
    }
  };

  const handleServiceInputChange = (e) => {
    setNewService({
      ...newService,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-danger">Profile not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Provider Profile</h1>
          <p>Manage your business profile and services</p>
        </div>

        <div className="profile-section">
          <div className="profile-header">
            <h2>Business Information</h2>
            {!editing ? (
              <button 
                className="btn btn-outline"
                onClick={() => setEditing(true)}
              >
                <FaEdit /> Edit Profile
              </button>
            ) : (
              <div className="edit-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleSaveProfile}
                >
                  <FaSave /> Save Changes
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => setEditing(false)}
                >
                  <FaTimes /> Cancel
                </button>
              </div>
            )}
          </div>

          <div className="profile-content">
            <div className="profile-info">
              <div className="info-group">
                <label>Business Name</label>
                {editing ? (
                  <input
                    type="text"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleInputChange}
                    className="form-control"
                  />
                ) : (
                  <p>{profile.businessName}</p>
                )}
              </div>

              <div className="info-group">
                <label>Description</label>
                {editing ? (
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="form-control"
                    rows="4"
                  />
                ) : (
                  <p>{profile.description}</p>
                )}
              </div>

              <div className="info-row">
                <div className="info-group">
                  <label>Location</label>
                  {editing ? (
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  ) : (
                    <p>{profile.location}</p>
                  )}
                </div>

                <div className="info-group">
                  <label>Phone</label>
                  {editing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  ) : (
                    <p>{profile.phone}</p>
                  )}
                </div>
              </div>

              <div className="info-row">
                <div className="info-group">
                  <label>Email</label>
                  {editing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  ) : (
                    <p>{profile.email}</p>
                  )}
                </div>

                <div className="info-group">
                  <label>Website</label>
                  {editing ? (
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  ) : (
                    <p>{profile.website || 'Not specified'}</p>
                  )}
                </div>
              </div>
            </div>

            {profile.photos && profile.photos.length > 0 && (
              <div className="profile-photos">
                <h3>Business Photos</h3>
                <div className="photos-grid">
                  {profile.photos.map((photo, index) => (
                    <div key={index} className="photo-item">
                      <img src={photo} alt={`Business photo ${index + 1}`} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="services-section">
          <div className="section-header">
            <h2>Services</h2>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddService(true)}
            >
              <FaPlus /> Add Service
            </button>
          </div>

          {showAddService && (
            <div className="add-service-form">
              <h3>Add New Service</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Service Name</label>
                  <input
                    type="text"
                    name="name"
                    value={newService.name}
                    onChange={handleServiceInputChange}
                    className="form-control"
                    placeholder="e.g., Hair Braiding"
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    value={newService.category}
                    onChange={handleServiceInputChange}
                    className="form-control"
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    name="price"
                    value={newService.price}
                    onChange={handleServiceInputChange}
                    className="form-control"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    name="duration"
                    value={newService.duration}
                    onChange={handleServiceInputChange}
                    className="form-control"
                    placeholder="60"
                    min="15"
                    step="15"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={newService.description}
                  onChange={handleServiceInputChange}
                  className="form-control"
                  rows="3"
                  placeholder="Describe the service..."
                />
              </div>

              <div className="form-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleAddService}
                >
                  Add Service
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => setShowAddService(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="services-grid">
            {services.length === 0 ? (
              <div className="empty-state">
                <p>No services added yet. Add your first service to get started!</p>
              </div>
            ) : (
              services.map(service => (
                <div key={service._id} className="service-card">
                  <div className="service-header">
                    <h3>{service.name}</h3>
                    <button
                      className="btn-icon"
                      onClick={() => handleDeleteService(service._id)}
                      title="Delete service"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  
                  <p className="service-description">{service.description}</p>
                  
                  <div className="service-details">
                    <span className="service-category">{service.category}</span>
                    <span className="service-price">${service.price}</span>
                    <span className="service-duration">{service.duration} min</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {profile.rating && (
          <div className="rating-section">
            <h2>Customer Ratings</h2>
            <div className="rating-summary">
              <div className="rating-average">
                <FaStar className="star-icon" />
                <span className="rating-number">{profile.rating.average.toFixed(1)}</span>
                <span className="rating-count">({profile.rating.count} reviews)</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderProfile;