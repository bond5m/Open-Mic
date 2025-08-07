import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

/**
 * Dashboard page allows users to create new rooms (if logged in) and view existing ones.
 * Also includes functionality to delete rooms with password verification.
 * @param {object} props - Component props.
 * @param {object} props.user - Current logged-in user object (or null if not logged in).
 */
const Dashboard = ({ user }) => {
  const [roomName, setRoomName] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedRoomToJoin, setSelectedRoomToJoin] = useState(null);
  const [joinPassword, setJoinPassword] = useState('');
  const [joinError, setJoinError] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRoomToDelete, setSelectedRoomToDelete] = useState(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const navigate = useNavigate();
  const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api`;



  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/rooms`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setRooms(data);
      } catch (err) {
        console.error('Failed to fetch rooms:', err);
        setError('Failed to load rooms. Please try again later.');
      }
    };

    if (user) {
      fetchRooms();
    } else {
      setRooms([]);
    }
  }, [API_BASE_URL, user]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');

    if (!roomName.trim()) {
      setError('Room name cannot be empty.');
      return;
    }
    if (!roomPassword.trim()) {
      setError('Room password cannot be empty.');
      return;
    }
    if (roomPassword.trim().length < 6) {
      setError('Room password must be at least 6 characters long.');
      return;
    }

    if (!user || !user.token) {
      setError('You must be logged in to create a room.');
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ name: roomName, password: roomPassword }),
      });

      if (response.status === 400) {
        const data = await response.json();
        setError(data.message || 'Room name already exists. Please choose another.');
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const newRoom = await response.json();
      setRooms((prevRooms) => [newRoom, ...prevRooms]);
      setRoomName('');
      setRoomPassword('');
      navigate(`/room/${newRoom.name}`);
    } catch (err) {
      console.error('Failed to create room:', err);
      setError('Failed to create room. Please try again.');
    }
  };

  const openJoinModal = (room) => {
    setSelectedRoomToJoin(room);
    setShowJoinModal(true);
    setJoinPassword('');
    setJoinError('');
  };

  const closeJoinModal = () => {
    setShowJoinModal(false);
    setSelectedRoomToJoin(null);
  };

  const handleJoinRoomSubmit = async (e) => {
    e.preventDefault();
    setJoinError('');

    if (!joinPassword.trim()) {
      setJoinError('Please enter the room password.');
      return;
    }

    if (!selectedRoomToJoin) return;

    try {
      const response = await fetch(`${API_BASE_URL}/rooms/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ roomName: selectedRoomToJoin.name, password: joinPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setJoinError(data.message || 'Failed to join room. Invalid password.');
        return;
      }

      console.log('Joined room successfully:', data);
      closeJoinModal();
      navigate(`/room/${selectedRoomToJoin.name}`);
    } catch (err) {
      console.error('Error joining room:', err);
      setJoinError('An unexpected error occurred while joining the room.');
    }
  };

  const openDeleteModal = (room) => {
    setSelectedRoomToDelete(room);
    setShowDeleteModal(true);
    setDeletePassword('');
    setDeleteError('');
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedRoomToDelete(null);
  };

  const handleDeleteRoomSubmit = async (e) => {
    e.preventDefault();
    setDeleteError('');

    if (!deletePassword.trim()) {
      setDeleteError('Please enter the room password to confirm deletion.');
      return;
    }

    if (!selectedRoomToDelete) return;

    if (!user || !user.token) {
      setDeleteError('You must be logged in to delete a room.');
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/rooms/${selectedRoomToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ password: deletePassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setDeleteError(data.message || 'Failed to delete room. Invalid password or not authorized.');
        return;
      }

      console.log('Room deleted successfully:', data.message);
      setRooms((prevRooms) => prevRooms.filter(room => room._id !== selectedRoomToDelete._id));
      closeDeleteModal();
    } catch (err) {
      console.error('Error deleting room:', err);
      setDeleteError('An unexpected error occurred while deleting the room.');
    }
  };

  return (
    <div className="dashboard-container">
      {/* Floating particles */}
      <div className="dashboard-particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>

      <div className="dashboard-content">
        <h1 className="dashboard-title">Open Mic Dashboard</h1>

        {/* Conditional rendering for Create Room section */}
        {user ? (
          <div className="dashboard-section">
            <h2>Create a New Room</h2>
            <form onSubmit={handleCreateRoom} className="dashboard-form">
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Enter a unique room name"
                aria-label="New room name"
                maxLength="50"
                className="dashboard-input"
              />
              <input
                type="password"
                value={roomPassword}
                onChange={(e) => setRoomPassword(e.target.value)}
                placeholder="Set a password for the room"
                aria-label="Room password"
                minLength="6"
                className="dashboard-input"
              />
              <button type="submit" className="dashboard-button">Create Room</button>
            </form>
            {error && <p className="dashboard-error">{error}</p>}
          </div>
        ) : (
          <div className="dashboard-section">
            <h2>Create a New Room</h2>
            <p style={{ color: '#ffffff', textAlign: 'center', marginBottom: '20px' }}>
              You must be logged in to create a room.
            </p>
            <button onClick={() => navigate('/login')} className="dashboard-button">
              Log In to Create Room
            </button>
            <p style={{ marginTop: '15px', textAlign: 'center', color: '#ffffff' }}>
              Don't have an account? <Link to="/signup" style={{ color: '#00ffff', textDecoration: 'none' }}>Sign Up</Link>
            </p>
          </div>
        )}

        {/* Conditional rendering for Existing Rooms section */}
        {user ? (
          <div className="dashboard-section">
            <h2>Existing Rooms</h2>
            {rooms.length === 0 ? (
              <p style={{ color: '#ffffff', textAlign: 'center' }}>No rooms created yet. Be the first!</p>
            ) : (
              rooms.map((room) => (
                <div key={room._id} className="dashboard-room-card">
                  <span className="dashboard-room-name">{room.name}</span>
                  <div className="dashboard-room-actions">
                    <button onClick={() => openJoinModal(room)} className="dashboard-action-btn">
                      Join Room
                    </button>
                    <button onClick={() => openDeleteModal(room)} className="dashboard-action-btn delete">
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="dashboard-section">
            <h2>Existing Rooms</h2>
            <p style={{ color: '#ffffff', textAlign: 'center' }}>
              Please log in to view and join existing rooms.
            </p>
          </div>
        )}

        {/* Join Room Modal */}
        {showJoinModal && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ background: 'rgba(0, 0, 0, 0.9)', border: '1px solid rgba(0, 255, 255, 0.3)' }}>
              <h3 style={{ color: '#00ffff' }}>Join Room: {selectedRoomToJoin?.name}</h3>
              <form onSubmit={handleJoinRoomSubmit} className="dashboard-form">
                <input
                  type="password"
                  value={joinPassword}
                  onChange={(e) => setJoinPassword(e.target.value)}
                  placeholder="Enter room password"
                  required
                  aria-label="Room password"
                  className="dashboard-input"
                />
                <button type="submit" className="dashboard-button">Join</button>
                {joinError && <p className="dashboard-error">{joinError}</p>}
              </form>
              <button onClick={closeJoinModal} className="dashboard-button" style={{ background: 'linear-gradient(45deg, #ff0066, #cc0044)' }}>
                Close
              </button>
            </div>
          </div>
        )}

        {/* Delete Room Modal */}
        {showDeleteModal && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ background: 'rgba(0, 0, 0, 0.9)', border: '1px solid rgba(255, 0, 102, 0.3)' }}>
              <h3 style={{ color: '#ff0066' }}>Delete Room: {selectedRoomToDelete?.name}</h3>
              <p style={{ color: '#ffffff', textAlign: 'center', marginBottom: '20px' }}>
                Are you sure you want to delete this room? This action cannot be undone.
              </p>
              <form onSubmit={handleDeleteRoomSubmit} className="dashboard-form">
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter room password to confirm"
                  required
                  aria-label="Delete room password"
                  className="dashboard-input"
                />
                <button type="submit" className="dashboard-button" style={{ background: 'linear-gradient(45deg, #ff0066, #cc0044)' }}>
                  Confirm Delete
                </button>
                {deleteError && <p className="dashboard-error">{deleteError}</p>}
              </form>
              <button onClick={closeDeleteModal} className="dashboard-button">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
