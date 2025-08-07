    require('dotenv').config(); // Load environment variables

    const mongoose = require('mongoose');

    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
      console.error('Error: MONGO_URI is not defined in your .env file.');
      process.exit(1); // Exit with an error code
    }

    console.log('Attempting to connect to MongoDB...');
    console.log('Using MONGO_URI:', MONGO_URI); // Verify URI is loaded

    mongoose.connect(MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000, // Keep this timeout short for quick testing
        socketTimeoutMS: 45000, // Keep-alive for longer operations
      })
      .then(() => {
        console.log('SUCCESS: MongoDB connected successfully!');
        mongoose.connection.close(); // Close connection after successful test
        process.exit(0); // Exit successfully
      })
      .catch((err) => {
        console.error('ERROR: MongoDB connection failed!');
        console.error(err);
        process.exit(1); // Exit with an error code
      });
    