import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaBars, FaTimes, FaUser, FaSignOutAlt } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-text">Beauty</span>
          <span className="brand-accent">Services</span>
        </Link>

        <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={closeMenu}>
            Home
          </Link>
          <Link to="/providers" className="nav-link" onClick={closeMenu}>
            Providers
          </Link>
          <Link to="/services" className="nav-link" onClick={closeMenu}>
            Services
          </Link>
          
          {isAuthenticated ? (
            <>
              <Link to="/bookings" className="nav-link" onClick={closeMenu}>
                My Bookings
              </Link>
              <div className="nav-dropdown">
                <button className="nav-dropdown-btn">
                  <FaUser className="user-icon" />
                  <span>{user?.firstName}</span>
                </button>
                <div className="nav-dropdown-content">
                  <Link to="/profile" onClick={closeMenu}>Profile</Link>
                  {user?.isProvider && (
                    <Link to="/provider-profile" onClick={closeMenu}>Provider Profile</Link>
                  )}
                  <button onClick={handleLogout} className="dropdown-logout">
                    <FaSignOutAlt />
                    Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={closeMenu}>
                Register
              </Link>
            </div>
          )}
        </div>

        <button className="navbar-toggle" onClick={toggleMenu}>
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;