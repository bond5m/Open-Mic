import React, { useState } from 'react';

/**
 * Contact page component with a form to send messages.
 */
const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+91'); // Pre-filled with +91
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState(''); // To show success/error messages
  const [error, setError] = useState(''); // To show validation errors

  // Base URL for your backend API
  
  const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api`;



  /**
   * Validates the phone number format.
   * @param {string} number - The phone number string.
   * @returns {boolean} - True if valid, false otherwise.
   */
  const validatePhoneNumber = (number) => {
    // Regex for +91 followed by exactly 10 digits
    return /^\+91[0-9]{10}$/.test(number);
  };

  /**
   * Handles the form submission.
   * Sends the contact message to the backend API.
   * @param {Event} e - The form submission event.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    setError('');

    // Client-side validation
    if (!name.trim() || !email.trim() || !message.trim() || !phoneNumber.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (!validatePhoneNumber(phoneNumber)) {
      setError('Please enter a valid Indian phone number (e.g., +919876543210).');
      return;
    }
    // Basic email validation (more robust validation should be on backend too)
    if (!/.+@.+\..+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }


    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, phoneNumber, message }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle backend validation errors or other server errors
        throw new Error(data.message || 'Failed to send message.');
      }

      setStatus(data.message || 'Your message has been sent successfully!');
      // Clear form fields on success
      setName('');
      setEmail('');
      setPhoneNumber('+91');
      setMessage('');
    } catch (err) {
      console.error('Error submitting contact form:', err);
      setError(err.message || 'Failed to send message. Please try again.');
    }
  };

  return (
    <div className="page-content">
      <h2>Contact Us</h2>
      <p>
        Have questions, suggestions, or feedback about Open Mic? We'd love to hear from you!
        Please fill out the form below.
      </p>

      <form onSubmit={handleSubmit} className="contact-form form-group">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
          required
          aria-label="Your Name"
          maxLength="100"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your Email"
          required
          aria-label="Your Email"
        />
        <input
          type="tel" // Use type="tel" for phone numbers
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="+91XXXXXXXXXX"
          required
          aria-label="Phone Number"
          pattern="^\+91[0-9]{10}$" // HTML5 pattern for basic validation
          title="Phone number must start with +91 and be followed by 10 digits"
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Your Message"
          rows="5"
          required
          aria-label="Your Message"
          maxLength="1000"
        ></textarea>
        <button type="submit">Send Message</button>

        {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
        {status && <p style={{ color: 'green', marginTop: '10px' }}>{status}</p>}
      </form>
    </div>
  );
};

export default Contact;
