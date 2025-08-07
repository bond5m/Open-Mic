import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';


/**
 * Signup page component for user registration.
 * @param {object} props - Component props.
 * @param {function} props.onLogin - Function to call on successful signup (auto-login), typically updates app-wide user state.
 */
const Signup = ({ onLogin }) => {
  const [username, setUsername] = useState(''); // Added username state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Base URL for your backend API
  const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api`;


  /**
   * Handles the signup form submission.
   * Sends a POST request to the backend's register endpoint.
   * @param {Event} e - The form submission event.
   */
  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle specific error messages from the backend (e.g., username/email exists)
        setError(data.message || 'Signup failed. Please try again.');
        return;
      }

      // If signup is successful (backend might auto-login and return a token)
      console.log('Signup successful:', data);
      // Call the onLogin prop to update the global user state
      if (onLogin) {
        onLogin(data); // Pass user data and token
      }
      navigate('/'); // Redirect to dashboard after successful signup/auto-login
    } catch (err) {
      console.error('Signup error:', err);
      setError('An unexpected error occurred. Please try again.');
    }
  };

  return (
    <div className="page-content">
      <h2>Sign Up for Open Mic</h2>
      <form onSubmit={handleSignup} className="form-group">
        <input
          type="text" // Input for username
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Choose a username"
          required
          aria-label="Username"
          maxLength="30"
        />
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
          placeholder="Create a password"
          required
          aria-label="Password"
          minLength="6"
        />
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm your password"
          required
          aria-label="Confirm Password"
        />
        <button type="submit">Sign Up</button>
        {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
      </form>
      <p style={{ marginTop: '20px' }}>
        Already have an account? <Link to="/login">Log In</Link>
      </p>
    </div>
  );
};

export default Signup;
