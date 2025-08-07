const Room = require('../models/Room');
const Feedback = require('../models/Feedback');
const bcrypt = require('bcryptjs');

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private
exports.createRoom = async (req, res) => {
  const { name, password } = req.body;
  const ownerId = req.user._id;

  try {
    const existingRoom = await Room.findOne({ name });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room name already exists. Please choose another.' });
    }

    const newRoom = new Room({ name, password, owner: ownerId });
    await newRoom.save();

    const roomWithoutPassword = newRoom.toObject();
    delete roomWithoutPassword.password;

    res.status(201).json(roomWithoutPassword);
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get room details by name
// @route   GET /api/rooms/:name
// @access  Public
exports.getRoomByName = async (req, res) => {
  try {
    const room = await Room.findOne({ name: req.params.name }).select('-password');
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json(room);
  } catch (error) {
    console.error('Error getting room:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find().select('-password').sort({ createdAt: -1 });
    res.json(rooms);
  } catch (error) {
    console.error('Error getting all rooms:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Join a room (with password verification)
// @route   POST /api/rooms/join
// @access  Public
exports.joinRoom = async (req, res) => {
  const { roomName, password } = req.body;

  try {
    const room = await Room.findOne({ name: roomName }).select('+password');
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isMatch = await bcrypt.compare(password, room.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid room password' });
    }

    res.json({ message: 'Successfully joined room', roomId: room._id, roomName: room.name });
  } catch (error) {
    console.error('Error joining room:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a room
// @route   DELETE /api/rooms/:id
// @access  Private - requires authentication and room password
exports.deleteRoom = async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;
  const userId = req.user._id;

  try {
    const room = await Room.findById(id).select('+password');
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isMatch = await bcrypt.compare(password, room.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid room password' });
    }

    await room.remove();

    await Feedback.deleteMany({ room: id });

    res.json({ message: 'Room and associated feedback deleted successfully' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete a feedback message
// @route   DELETE /api/feedback/:id
// @access  Private - requires authentication
exports.deleteFeedback = async (req, res) => {
  const { id } = req.params; // Feedback ID
  const userId = req.user._id; // Authenticated user ID

  try {
    const feedback = await Feedback.findById(id);

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check if the authenticated user is the one who sent the message
    if (feedback.senderId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this feedback' });
    }

    await feedback.remove();
    // For Mongoose 7.x, use: await Feedback.deleteOne({ _id: id });

    // Broadcast a socket event to update all clients in the room
    // Note: The socket.io instance is not available here. We'll handle this in the frontend.
    // A simpler approach is to have the frontend re-fetch the feedback list.

    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all feedback for a specific room
// @route   GET /api/feedback/:roomName
// @access  Public
exports.getFeedbackForRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ name: req.params.roomName });
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const feedbackList = await Feedback.find({ room: room._id }).sort({ createdAt: 1 });
    res.json(feedbackList);
  } catch (error) {
    console.error('Error getting feedback for room:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};
