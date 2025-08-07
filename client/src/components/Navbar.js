import React, { useState } from 'react'; // Import useState
import { Link } from 'react-router-dom';
import './Navbar.css';

/**
 * Navbar component for navigation and theme toggling.
 * Implements a responsive design with a hamburger menu for mobile.
 * @param {object} props - Component props.
 * @param {string} props.theme - Current theme ('light' or 'dark').
 * @param {function} props.toggleTheme - Function to toggle the theme.
 * @param {object} props.user - Current logged-in user object (or null if not logged in).
 * @param {function} props.onLogout - Function to call when user logs out.
 */
const Navbar = ({ theme, toggleTheme, user, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // State for mobile menu visibility

  // Function to toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Function to close mobile menu when a link is clicked
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className={`navbar ${theme}`}>
      <div className="navbar-header"> {/* Group brand and hamburger */}
        <div className="navbar-brand">
          <Link to="/" onClick={closeMobileMenu}>Open Mic</Link>
        </div>
        {/* Hamburger icon for mobile */}
        <button className="hamburger-icon" onClick={toggleMobileMenu} aria-label="Toggle navigation menu">
          <div className="bar"></div>
          <div className="bar"></div>
          <div className="bar"></div>
        </button>
      </div>

      {/* Navigation links - conditionally shown/hidden */}
      <ul className={`navbar-links ${isMobileMenuOpen ? 'open' : ''}`}>
        <li><Link to="/" onClick={closeMobileMenu}>Home</Link></li>
        <li><Link to="/about" onClick={closeMobileMenu}>About</Link></li>
        <li><Link to="/contact" onClick={closeMobileMenu}>Contact Us</Link></li>
        {/* Link to Admin Contact Messages, visible if user is logged in */}
        {/* {user && (
          <li><Link to="/admin/messages" onClick={closeMobileMenu}>Contact Messages</Link></li>
        )} */}
      </ul>

      <div className="navbar-actions">
        {/* Theme Toggle Button */}
        <button onClick={toggleTheme} className="theme-toggle-button">
          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>

        {/* Conditional rendering for Auth buttons or User Info/Logout */}
        {user ? (
          <>
            <span className="welcome-message">Welcome, {user.username}!</span>
            <button onClick={() => { onLogout(); closeMobileMenu(); }} className="logout-button">Log Out</button>
          </>
        ) : (
          <>
            <Link to="/signup" onClick={closeMobileMenu} className="signup-button-nav">Sign Up</Link>
            <Link to="/login" onClick={closeMobileMenu} className="login-button-nav">Log In</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
