const mongoose = require('mongoose');

// Define the Feedback schema
const FeedbackSchema = new mongoose.Schema({
  // A reference to the room the feedback belongs to
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Feedback must belong to a room'],
  },
  // The content of the feedback (for text messages)
  content: {
    type: String,
    // Not required if audioContent is present
    trim: true,
    maxlength: [500, 'Text feedback cannot exceed 500 characters'],
  },
  // New: Field to store Base64 encoded audio data
  audioContent: {
    type: String, // Will store Base64 string
    // Not required if content is present
  },
  // The username of the person who sent the feedback
  senderUsername: {
    type: String,
    required: [true, 'Sender username is required'],
    trim: true,
  },
  // The ID of the user who sent the feedback (for delete verification)
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender ID is required'],
  },
  // The date the feedback was submitted
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Add a validation to ensure either content or audioContent is present
FeedbackSchema.pre('validate', function(next) {
  if (!this.content && !this.audioContent) {
    this.invalidate('content', 'Feedback must have either text content or audio content.');
  }
  next();
});

// Export the Feedback model
module.exports = mongoose.model('Feedback', FeedbackSchema);
