const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // For password hashing

// Define the User schema
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Please provide a username'], // Username is required
    unique: true, // Username must be unique
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
  },
  email: {
    type: String,
    required: [true, 'Please provide an email address'], // Email is required
    unique: true, // Email must be unique
    trim: true,
    lowercase: true, // Store email in lowercase
    match: [/.+@.+\..+/, 'Please provide a valid email address'], // Email format validation
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'], // Password is required
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false, // Do not return password by default
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash the password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) { // Only hash if password is new or modified
    next();
  }
  const salt = await bcrypt.genSalt(10); // Generate a 10-round salt
  this.password = await bcrypt.hash(this.password, salt); // Hash the password
  next();
});

// Method to compare passwords
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password); // Compare entered password with hashed password
};

module.exports = mongoose.model('User', UserSchema);
