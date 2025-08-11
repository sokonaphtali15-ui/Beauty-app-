import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';
import axios from 'axios';
import './ServiceProviders.css';

const ServiceProviders = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchProviders();
    fetchCategories();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/providers');
      setProviders(response.data);
    } catch (err) {
      setError('Failed to fetch service providers');
      console.error('Error fetching providers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/services/categories');
      setCategories(response.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || 
                           provider.services.some(service => service.category === selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading service providers...</div>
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
          <h1>Service Providers</h1>
          <p>Find and connect with local beauty professionals</p>
        </div>

        <div className="filters">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search providers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-filter"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {filteredProviders.length === 0 ? (
          <div className="empty-state">
            <p>No service providers found matching your criteria.</p>
          </div>
        ) : (
          <div className="providers-grid">
            {filteredProviders.map(provider => (
              <div key={provider._id} className="provider-card">
                <div className="provider-image">
                  {provider.photos && provider.photos.length > 0 ? (
                    <img src={provider.photos[0]} alt={provider.businessName} />
                  ) : (
                    <div className="provider-placeholder">
                      <span>{provider.businessName.charAt(0)}</span>
                    </div>
                  )}
                </div>

                <div className="provider-info">
                  <h3 className="provider-name">{provider.businessName}</h3>
                  
                  {provider.rating && (
                    <div className="provider-rating">
                      <FaStar className="star-icon" />
                      <span>{provider.rating.average.toFixed(1)}</span>
                      <span className="rating-count">({provider.rating.count} reviews)</span>
                    </div>
                  )}

                  <p className="provider-description">
                    {provider.description.length > 100 
                      ? `${provider.description.substring(0, 100)}...` 
                      : provider.description}
                  </p>

                  <div className="provider-details">
                    {provider.location && (
                      <div className="detail-item">
                        <FaMapMarkerAlt />
                        <span>{provider.location}</span>
                      </div>
                    )}
                    
                    {provider.phone && (
                      <div className="detail-item">
                        <FaPhone />
                        <span>{provider.phone}</span>
                      </div>
                    )}
                    
                    {provider.email && (
                      <div className="detail-item">
                        <FaEnvelope />
                        <span>{provider.email}</span>
                      </div>
                    )}
                  </div>

                  <div className="provider-services">
                    <h4>Services Offered:</h4>
                    <div className="services-list">
                      {provider.services.slice(0, 3).map(service => (
                        <span key={service._id} className="service-tag">
                          {service.name}
                        </span>
                      ))}
                      {provider.services.length > 3 && (
                        <span className="service-tag more">
                          +{provider.services.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  <Link 
                    to={`/providers/${provider._id}`} 
                    className="btn btn-primary btn-block"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceProviders;