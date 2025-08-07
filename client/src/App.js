import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Room from './pages/Room';
import About from './pages/About';
import Contact from './pages/Contact';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  // State for managing the theme (light/dark)
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'light';
  });

  // State for managing user authentication
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('userInfo');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Effect to apply theme class to the body and save to localStorage
  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Function to toggle between 'light' and 'dark' themes
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  /**
   * Handles user login/signup success.
   * Saves user info and token to local storage and updates state.
   * @param {object} userInfo - User data including _id, username, email, and token.
   */
  const handleUserLogin = (userInfo) => {
    setUser(userInfo);
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
  };

  /**
   * Handles user logout.
   * Clears user info from state and local storage.
   */
  const handleUserLogout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
  };

  return (
    <Router>
      {/* Navbar is now outside the .App div to act as a fixed header */}
      <Navbar theme={theme} toggleTheme={toggleTheme} user={user} onLogout={handleUserLogout} />
      <div className={`App ${theme}`}> {/* Apply theme class to App container */}
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/room/:roomName" element={<Room user={user} />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signup" element={<Signup onLogin={handleUserLogin} />} />
          <Route path="/login" element={<Login onLogin={handleUserLogin} />} />
          <Route path="*" element={<div><h1>404 Not Found</h1><p>The page you are looking for does not exist.</p></div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
