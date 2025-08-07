const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // For password hashing

// Define the Room schema
const RoomSchema = new mongoose.Schema({
  // The name of the room, which must be unique
  name: {
    type: String,
    required: [true, 'Please provide a room name'],
    unique: true,
    trim: true,
    minlength: [3, 'Room name must be at least 3 characters long'],
    maxlength: [50, 'Room name cannot exceed 50 characters'],
  },
  // The password for the room (will be hashed)
  password: {
    type: String,
    required: [true, 'Please provide a room password'],
    minlength: [6, 'Room password must be at least 6 characters long'],
    select: false, // Do not return password by default
  },
  // A reference to the user who created the room
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'A room must have an owner'],
  },
  // The date the room was created
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash the password before saving
RoomSchema.pre('save', async function (next) {
  if (!this.isModified('password')) { // Only hash if password is new or modified
    next();
  }
  const salt = await bcrypt.genSalt(10); // Generate a 10-round salt
  this.password = await bcrypt.hash(this.password, salt); // Hash the password
  next();
});

// Export the Room model
module.exports = mongoose.model('Room', RoomSchema);
