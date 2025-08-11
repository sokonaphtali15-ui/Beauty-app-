import React from 'react';
import { Link } from 'react-router-dom';
import { FaPalette, FaCut, FaHandSparkles, FaSpa, FaStar } from 'react-icons/fa';
import './Home.css';

const Home = () => {
  const categories = [
    {
      id: 'braiding',
      name: 'Braiding',
      icon: <FaCut />,
      description: 'Professional braiding services for all hair types and styles.'
    },
    {
      id: 'makeup',
      name: 'Makeup',
      icon: <FaPalette />,
      description: 'Beautiful makeup application for special occasions and everyday looks.'
    },
    {
      id: 'nails',
      name: 'Nails',
      icon: <FaHandSparkles />,
      description: 'Manicures, pedicures, and nail art from skilled technicians.'
    },
    {
      id: 'hair',
      name: 'Hair Styling',
      icon: <FaCut />,
      description: 'Cutting, coloring, and styling services for all hair types.'
    },
    {
      id: 'skincare',
      name: 'Skincare',
      icon: <FaSpa />,
      description: 'Facial treatments and skincare consultations.'
    },
    {
      id: 'massage',
      name: 'Massage',
      icon: <FaSpa />,
      description: 'Relaxing massage therapy and wellness services.'
    }
  ];

  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <h1>Find Your Perfect Beauty Service</h1>
          <p>Connect with local beauty professionals and book appointments with ease</p>
          <div className="hero-buttons">
            <Link to="/providers" className="btn btn-primary">
              Find Providers
            </Link>
            <Link to="/register" className="btn btn-outline">
              Join as Provider
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Service Categories</h2>
          <p className="section-subtitle">
            Discover a wide range of beauty services offered by local professionals
          </p>
          
          <div className="category-grid">
            {categories.map((category) => (
              <Link 
                key={category.id} 
                to={`/services?category=${category.id}`}
                className="category-card"
              >
                <div className="category-icon">
                  {category.icon}
                </div>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-light">
        <div className="container">
          <h2 className="section-title">Why Choose Us?</h2>
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">
                <FaStar />
              </div>
              <h3>Verified Professionals</h3>
              <p>All service providers are verified and reviewed by our community.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <FaStar />
              </div>
              <h3>Easy Booking</h3>
              <p>Book appointments in just a few clicks with our simple booking system.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <FaStar />
              </div>
              <h3>Local Services</h3>
              <p>Find beauty professionals in your area for convenient access.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;