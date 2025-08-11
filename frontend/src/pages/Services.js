import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaStar, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import axios from 'axios';
import './Services.css';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    fetchServices();
    fetchCategories();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/services');
      setServices(response.data);
    } catch (err) {
      setError('Failed to fetch services');
      console.error('Error fetching services:', err);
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

  const filteredAndSortedServices = services
    .filter(service => {
      const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           service.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || service.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'duration':
          return a.duration - b.duration;
        case 'rating':
          if (a.provider.rating && b.provider.rating) {
            return b.provider.rating.average - a.provider.rating.average;
          }
          return 0;
        default:
          return a.name.localeCompare(b.name);
      }
    });

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading">Loading services...</div>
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
          <h1>Beauty Services</h1>
          <p>Discover and book a wide range of beauty services</p>
        </div>

        <div className="filters">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search services..."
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

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-filter"
          >
            <option value="name">Sort by Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="duration">Duration</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        {filteredAndSortedServices.length === 0 ? (
          <div className="empty-state">
            <p>No services found matching your criteria.</p>
          </div>
        ) : (
          <div className="services-grid">
            {filteredAndSortedServices.map(service => (
              <div key={service._id} className="service-card">
                <div className="service-header">
                  <h3 className="service-name">{service.name}</h3>
                  <span className="service-price">${service.price}</span>
                </div>

                <p className="service-description">
                  {service.description.length > 120 
                    ? `${service.description.substring(0, 120)}...` 
                    : service.description}
                </p>

                <div className="service-meta">
                  <div className="service-category">
                    <span className="category-badge">{service.category}</span>
                  </div>
                  
                  <div className="service-duration">
                    <FaClock />
                    <span>{service.duration} min</span>
                  </div>
                </div>

                <div className="provider-info">
                  <div className="provider-avatar">
                    {service.provider.photos && service.provider.photos.length > 0 ? (
                      <img src={service.provider.photos[0]} alt={service.provider.businessName} />
                    ) : (
                      <div className="provider-avatar-placeholder">
                        <span>{service.provider.businessName.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="provider-details">
                    <h4 className="provider-name">{service.provider.businessName}</h4>
                    
                    {service.provider.rating && (
                      <div className="provider-rating">
                        <FaStar className="star-icon" />
                        <span>{service.provider.rating.average.toFixed(1)}</span>
                        <span className="rating-count">({service.provider.rating.count})</span>
                      </div>
                    )}
                    
                    {service.provider.location && (
                      <div className="provider-location">
                        <FaMapMarkerAlt />
                        <span>{service.provider.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="service-actions">
                  <Link 
                    to={`/providers/${service.provider._id}`} 
                    className="btn btn-outline"
                  >
                    View Provider
                  </Link>
                  
                  <Link 
                    to={`/providers/${service.provider._id}`} 
                    className="btn btn-primary"
                  >
                    Book Now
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

export default Services;