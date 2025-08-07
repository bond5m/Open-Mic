const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth'); // प्रमाणीकरण मध्यस्थ आयात करें
const {
  createRoom,
  getRoomByName,
  getAllRooms,
  joinRoom,
  deleteRoom, // नया रूम कंट्रोलर फ़ंक्शन
} = require('../controllers/roomController'); // रूम कंट्रोलर से फ़ंक्शन आयात करें

// @route   POST /api/rooms
// @desc    एक नया रूम बनाएँ
// @access  निजी (Private)
router.post('/', protect, createRoom);

// @route   GET /api/rooms/:name
// @desc    नाम से रूम विवरण प्राप्त करें
// @access  सार्वजनिक (Public)
router.get('/:name', getRoomByName);

// @route   GET /api/rooms
// @desc    सभी रूम प्राप्त करें
// @access  सार्वजनिक (Public)
router.get('/', getAllRooms);

// @route   POST /api/rooms/join
// @desc    पासवर्ड के साथ एक रूम में शामिल हों
// @access  सार्वजनिक (Public)
router.post('/join', joinRoom);

// @route   DELETE /api/rooms/:id
// @desc    एक रूम को डिलीट करें (पासवर्ड सत्यापन के साथ)
// @access  निजी (Private) - प्रमाणीकरण की आवश्यकता है
router.delete('/:id', protect, deleteRoom); // नया डिलीट मार्ग

module.exports = router;
