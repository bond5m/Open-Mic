const ContactMessage = require('../models/ContactMessage');

// @desc    Submit a new contact message
// @route   POST /api/contact
// @access  Public
exports.submitContactMessage = async (req, res) => {
  const { name, email, phoneNumber, message } = req.body;

  try {
    const newMessage = await ContactMessage.create({
      name,
      email,
      phoneNumber,
      message,
    });

    res.status(201).json({
      success: true,
      data: newMessage,
      message: 'Your message has been sent successfully!',
    });
  } catch (error) {
    console.error('Error saving contact message:', error);
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Failed to send message. Server Error.' });
  }
};
