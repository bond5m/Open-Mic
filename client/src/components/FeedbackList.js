import React, { useEffect, useRef } from 'react';

/**
 * FeedbackList component displays a list of feedback items.
 * @param {object} props - Component props.
 * @param {Array<object>} props.feedback - An array of feedback objects to display.
 * Each object should have '_id', 'content', 'audioContent', 'createdAt', 'senderUsername', 'senderId' properties.
 * @param {object} props.currentUser - The currently logged-in user object (for delete access).
 * @param {string} props.API_BASE_URL - The base URL for the backend API.
 * @param {object} props.socket - Socket.io instance for real-time communication.
 * @param {function} props.setFeedbackList - Function to update the feedback list state.
 */
const FeedbackList = ({ feedback, currentUser, API_BASE_URL, socket, setFeedbackList }) => {
  const blobUrlsRef = useRef(new Set());

  // Cleanup blob URLs when component unmounts
  useEffect(() => {
    return () => {
      blobUrlsRef.current.forEach(url => {
        URL.revokeObjectURL(url);
      });
      blobUrlsRef.current.clear();
    };
  }, []);

  const handleDeleteFeedback = async (feedbackId) => {
    if (!currentUser || !currentUser.token) {
      alert('You must be logged in to delete feedback.');
      return;
    }

    // Using a simple confirm. For a real app, use a custom modal.
    if (window.confirm('Are you sure you want to delete this feedback?')) {
      try {
        // Use socket event for real-time deletion
        socket.emit('deleteFeedback', { feedbackId });
        
        // Optimistically remove the feedback from the UI immediately
        setFeedbackList(prev => prev.filter(f => f._id !== feedbackId));
        
        console.log('Delete request sent via socket!');
      } catch (error) {
        console.error('Error sending delete request:', error);
        alert(`Error deleting feedback: ${error.message}`);
      }
    }
  };

  // Convert base64 audio to blob URL
  const base64ToBlobUrl = (base64String) => {
    try {
      const byteCharacters = atob(base64String);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      blobUrlsRef.current.add(url);
      return url;
    } catch (error) {
      console.error('Error converting base64 to blob:', error);
      return null;
    }
  };

  return (
    <div className="feedback-list-container">
      {feedback.length === 0 ? (
        <p>No feedback yet. Be the first to share!</p>
      ) : (
        feedback.map((item) => {
          const isAudioMessage = item.audioContent && !item.content;
          const audioUrl = isAudioMessage ? base64ToBlobUrl(item.audioContent) : null;

          return (
            <div key={item._id} className="feedback-item">
              <div className="feedback-header">
                <span className="feedback-sender">
                  <strong>{item.senderUsername || 'Anonymous'}</strong>
                  {isAudioMessage && <span className="message-type-badge">🎤 Voice</span>}
                </span>
                <span className="feedback-timestamp">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
              
              {isAudioMessage ? (
                <div className="audio-message-content">
                  <audio 
                    controls 
                    src={audioUrl} 
                    className="audio-player"
                    onError={(e) => console.error('Audio playback error:', e)}
                  />
                  <p className="audio-message-label">Voice Message</p>
                </div>
              ) : (
                <p className="feedback-content">{item.content}</p>
              )}
              
              {/* Show delete button only if current user is the sender */}
              {currentUser && item.senderId === currentUser._id && (
                <button
                  onClick={() => handleDeleteFeedback(item._id)}
                  className="delete-feedback-button"
                  title="Delete your message"
                >
                  Delete
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default FeedbackList;
