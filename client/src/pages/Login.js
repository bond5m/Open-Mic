import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

/**
 * Login page component for user authentication.
 * @param {object} props - Component props.
 * @param {function} props.onLogin - Function to call on successful login, typically updates app-wide user state.
 */
const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Base URL for your backend API
  const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api`;


  /**
   * Handles the login form submission.
   * Sends a POST request to the backend's login endpoint.
   * @param {Event} e - The form submission event.
   */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle specific error messages from the backend
        setError(data.message || 'Login failed. Please check your credentials.');
        return;
      }

      // If login is successful
      console.log('Login successful:', data);
      // Call the onLogin prop to update the global user state
      if (onLogin) {
        onLogin(data); // Pass user data and token
      }
      navigate('/'); // Redirect to dashboard after successful login
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    }
  };

  return (
    <div className="page-content">
      <h2>Log In to Open Mic</h2>
      <form onSubmit={handleLogin} className="form-group">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          aria-label="Email"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          aria-label="Password"
        />
        <button type="submit">Log In</button>
        {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
      </form>
      <p style={{ marginTop: '20px' }}>
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </p>
    </div>
  );
};

export default Login;
