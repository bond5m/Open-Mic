const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth'); // Import auth middleware
const {
  getFeedbackForRoom,
  deleteFeedback, // New function for deleting feedback
} = require('../controllers/roomController');

// @route   GET /api/feedback/:roomName
// @desc    Get all feedback for a specific room
// @access  Public
router.get('/:roomName', getFeedbackForRoom);

// @route   DELETE /api/feedback/:id
// @desc    Delete a specific feedback message
// @access  Private (requires authentication)
router.delete('/:id', protect, deleteFeedback);

module.exports = router;
