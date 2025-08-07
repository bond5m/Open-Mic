const mongoose = require('mongoose');

// Define the Contact Message schema
const ContactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'], // Name is compulsory
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: { // Adding email to allow for replies
    type: String,
    required: [true, 'Please provide your email'],
    trim: true,
    lowercase: true,
    match: [/.+@.+\..+/, 'Please provide a valid email address'], // Email format validation
  },
  phoneNumber: {
    type: String,
    required: [true, 'Please provide your phone number'], // Phone number is compulsory
    trim: true,
    // Regex for Indian phone number: +91 followed by 10 digits
    match: [/^\+91[0-9]{10}$/, 'Please provide a valid Indian phone number starting with +91 and followed by 10 digits'],
  },
  message: {
    type: String,
    required: [true, 'Please provide your message'], // Message is compulsory
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ContactMessage', ContactMessageSchema);
