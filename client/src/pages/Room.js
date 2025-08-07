import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import socket from '../socket';
import FeedbackForm from '../components/FeedbackForm';
import FeedbackList from '../components/FeedbackList';
import UsersInRoomList from '../components/UsersInRoomList'; // New import for user list

/**
 * Room page displays feedback for a specific room and allows users to submit new feedback.
 * @param {object} props - Component props.
 * @param {object} props.user - Current logged-in user object (or null if not logged in).
 */
const Room = ({ user }) => {
  const { roomName } = useParams();
  const navigate = useNavigate();

  const [feedbackList, setFeedbackList] = useState([]);
  const [roomId, setRoomId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [usersInRoom, setUsersInRoom] = useState([]); // New state for users in room

  const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api`;


  useEffect(() => {
    const fetchRoomAndFeedback = async () => {
      try {
        const roomResponse = await fetch(`${API_BASE_URL}/rooms/${roomName}`);
        if (roomResponse.status === 404) {
          setError('Room not found. Please check the room name.');
          setLoading(false);
          return;
        }
        if (!roomResponse.ok) {
          throw new Error(`HTTP error! status: ${roomResponse.status}`);
        }
        const roomData = await roomResponse.json();
        setRoomId(roomData._id);

        const feedbackResponse = await fetch(`${API_BASE_URL}/feedback/${roomName}`);
        if (!feedbackResponse.ok) {
          throw new Error(`HTTP error! status: ${feedbackResponse.status}`);
        }
        const initialFeedback = await feedbackResponse.json();
        setFeedbackList(initialFeedback);

        setLoading(false);
        setError('');

        // After successfully fetching room details and setting roomId, join the socket room
        // Pass username and userId from the logged-in user
        if (user) {
          socket.emit('joinRoom', { roomId: roomData._id, username: user.username, userId: user._id });
        } else {
          // Handle case where user is not logged in but tries to access room directly
          // Maybe redirect to login or show a message
          setError('You must be logged in to join a room and send feedback.');
          setLoading(false);
          return;
        }

      } catch (err) {
        console.error('Error fetching room or feedback:', err);
        setError('Failed to load room data. Please try again.');
        setLoading(false);
      }
    };

    fetchRoomAndFeedback();

    // Listen for 'feedbackReceived' events from the server
    socket.on('feedbackReceived', (newFeedback) => {
      setFeedbackList((prevFeedback) => [...prevFeedback, newFeedback]);
    });

    // Listen for 'feedbackDeleted' events from the server
    socket.on('feedbackDeleted', (feedbackId) => {
      setFeedbackList((prevFeedback) => prevFeedback.filter(f => f._id !== feedbackId));
      console.log(`Feedback ${feedbackId} deleted in real-time`);
    });

    // Listen for 'feedbackDeleteError' events from the server
    socket.on('feedbackDeleteError', (error) => {
      console.error('Feedback delete error:', error.message);
      alert(`Error deleting feedback: ${error.message}`);
      // Optionally, you could re-fetch the feedback list here to ensure consistency
    });

    // Listen for 'roomUsersUpdated' events from the server
    socket.on('roomUsersUpdated', (users) => {
      setUsersInRoom(users);
    });

    // Cleanup function: This runs when the component unmounts
    return () => {
      console.log('Leaving room, cleaning up socket listeners.');
      socket.off('feedbackReceived');
      socket.off('feedbackDeleted');
      socket.off('feedbackDeleteError');
      socket.off('roomUsersUpdated');
      // Optionally, emit a 'leaveRoom' event if your backend needs to track this
      // socket.emit('leaveRoom', { roomId: roomId, userId: user._id });
    };
  }, [roomName, API_BASE_URL, user, navigate]); // Add navigate to dependencies

  if (loading) {
    return <p>Loading room...</p>;
  }

  if (error) {
    return (
      <div>
        <p style={{ color: 'red' }}>{error}</p>
        <button onClick={() => navigate('/')}>Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="room-container"> {/* Add a container for layout */}
      <div className="main-room-content">
        <h1>Room: {roomName}</h1>
        <p>Share this link with others to get anonymous feedback:</p>
        <p style={{ fontWeight: 'bold', wordBreak: 'break-all' }}>
          {window.location.origin}/room/{roomName}
        </p>

        {/* Display the list of feedback */}
        <FeedbackList 
          feedback={feedbackList} 
          currentUser={user} 
          API_BASE_URL={API_BASE_URL}
          socket={socket}
          setFeedbackList={setFeedbackList}
        />

        {/* Form to submit new feedback */}
        {roomId && user && <FeedbackForm roomId={roomId} senderUsername={user.username} senderId={user._id} />}
      </div>

      {/* Users in Room List */}
      <div className="users-in-room-block">
        <UsersInRoomList users={usersInRoom} />
      </div>
    </div>
  );
};

export default Room;
