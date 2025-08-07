const mongoose = require('mongoose');

// Define the Feedback schema
const FeedbackSchema = new mongoose.Schema({
  // A reference to the room the feedback belongs to
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Feedback must belong to a room'],
  },
  // The content of the feedback
  content: {
    type: String,
    required: [true, 'Please provide feedback content'],
    trim: true,
    minlength: [1, 'Feedback cannot be empty'],
    maxlength: [500, 'Feedback cannot exceed 500 characters'],
  },
  // The date the feedback was submitted
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Export the Feedback model
module.exports = mongoose.model('Feedback', FeedbackSchema);
