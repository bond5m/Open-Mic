// Load environment variables from a .env file
require('dotenv').config();

// Debugging lines
console.log('MONGO_URI from .env:', process.env.MONGO_URI);
console.log('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'Yes' : 'No');

const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');

const handleSocket = require('./socket');

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Connection retry logic
const connectWithRetry = async (retries = 5, delay = 5000) => {
  while (retries > 0) {
    try {
      console.log(`Attempting to connect to MongoDB (Retries left: ${retries})...`);
      await mongoose.connect(MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000,
      });
      console.log('MongoDB connected successfully!');
      return true;
    } catch (err) {
      console.error(`MongoDB connection attempt failed. Retrying in ${delay / 1000} seconds...`);
      console.error(err.message);
      retries--;
      await new Promise(res => setTimeout(res, delay));
    }
  }
  console.error('Failed to connect to MongoDB after multiple retries. Exiting...');
  return false;
};

const startServer = async () => {
  const isConnected = await connectWithRetry();

  if (!isConnected) {
    process.exit(1);
  }

  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  handleSocket(io);

  app.get('/', (req, res) => {
    res.send('Open Mic API is running...');
  });

  // Add the new contact route here
  app.use('/api/contact', require('./routes/contactRoutes'));
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/rooms', require('./routes/roomRoutes'));
  app.use('/api/feedback', require('./routes/feedbackRoutes'));

  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();
