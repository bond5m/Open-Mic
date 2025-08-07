const Room = require('./models/Room');
const Feedback = require('./models/Feedback');

// A simple in-memory store for users in rooms.
const usersInRooms = {}; // Format: { roomId: [{ socketId: '...', username: '...', userId: '...' }, ...] }

/**
 * Broadcasts the updated list of users for a specific room to all clients in that room.
 * @param {object} io The Socket.IO server instance.
 * @param {string} roomId The ID of the room.
 */
const broadcastRoomUsers = (io, roomId) => {
  const users = usersInRooms[roomId] ? usersInRooms[roomId].map(u => u.username) : [];
  io.to(roomId).emit('roomUsersUpdated', users);
  console.log(`Room ${roomId} users updated:`, users);
};

/**
 * Handles all Socket.IO connections and events.
 * @param {object} io The Socket.IO server instance.
 */
module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected with ID: ${socket.id}`);

    // Listen for a 'joinRoom' event from the client
    socket.on('joinRoom', async ({ roomId, username, userId }) => {
      socket.roomId = roomId;
      socket.username = username;
      socket.userId = userId;

      socket.join(roomId);
      console.log(`User ${username} (${socket.id}) joined room ${roomId}`);

      if (!usersInRooms[roomId]) {
        usersInRooms[roomId] = [];
      }
      usersInRooms[roomId] = usersInRooms[roomId].filter(u => u.socketId !== socket.id);
      usersInRooms[roomId].push({ socketId: socket.id, username, userId });

      broadcastRoomUsers(io, roomId);
    });

    // Update: Listen for 'newFeedback' event which now can contain audio or text
    socket.on('newFeedback', async ({ roomId, content, audioContent, senderUsername, senderId }) => {
      try {
        // Ensure at least one type of content is provided
        if (!content && !audioContent) {
          console.warn('Attempted to send empty feedback (no text or audio).');
          socket.emit('feedbackError', { message: 'Feedback must have content (text or audio).' });
          return;
        }

        const newFeedback = await Feedback.create({
          room: roomId,
          content: content || null, // Set to null if not provided
          audioContent: audioContent || null, // Set to null if not provided
          senderUsername,
          senderId,
        });

        io.to(roomId).emit('feedbackReceived', newFeedback);
        console.log(`New feedback received in room ${roomId} from ${senderUsername}: ${content ? `"${content}"` : '[Audio Message]'}`);
      } catch (error) {
        console.error('Error saving new feedback:', error);
        if (error.name === 'ValidationError') {
          const messages = Object.values(error.errors).map(val => val.message);
          socket.emit('feedbackError', { message: messages.join(', ') });
        } else {
          socket.emit('feedbackError', { message: 'Server error saving feedback.' });
        }
      }
    });

    // Listen for 'deleteFeedback' event from the client
    socket.on('deleteFeedback', async ({ feedbackId }) => {
      try {
        const feedback = await Feedback.findById(feedbackId);

        if (!feedback) {
          console.log(`Feedback with ID ${feedbackId} not found.`);
          socket.emit('feedbackDeleteError', { message: 'Feedback not found.' });
          return;
        }

        if (!socket.userId || feedback.senderId.toString() !== socket.userId.toString()) {
          console.warn(`Unauthorized delete attempt for feedback ${feedbackId} by user ${socket.userId}`);
          socket.emit('feedbackDeleteError', { message: 'Not authorized to delete this feedback.' });
          return;
        }

        await Feedback.deleteOne({ _id: feedbackId });

        io.to(feedback.room.toString()).emit('feedbackDeleted', feedbackId);
        console.log(`Feedback ${feedbackId} deleted by ${socket.username} in room ${feedback.room}`);

      } catch (error) {
        console.error('Error deleting feedback via socket:', error);
        socket.emit('feedbackDeleteError', { message: 'Server error during feedback deletion.' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected with ID: ${socket.id}`);

      const { roomId, username } = socket;

      if (roomId && username && usersInRooms[roomId]) {
        usersInRooms[roomId] = usersInRooms[roomId].filter(
          (user) => user.socketId !== socket.id
        );
        console.log(`User ${username} removed from room ${roomId}`);
        broadcastRoomUsers(io, roomId);

        if (usersInRooms[roomId].length === 0) {
          delete usersInRooms[roomId];
          console.log(`Room ${roomId} is now empty and removed from tracking.`);
        }
      }
    });
  });
};
