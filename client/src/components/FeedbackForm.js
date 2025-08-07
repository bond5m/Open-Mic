import React, { useState, useRef } from 'react';
import socket from '../socket';

/**
 * FeedbackForm component allows users to submit anonymous feedback with text and voice messages.
 * It emits 'newFeedback' event to the server via Socket.IO.
 * @param {object} props - Component props.
 * @param {string} props.roomId - The ID of the room to which feedback is being submitted.
 * @param {string} props.senderUsername - The username of the sender.
 * @param {string} props.senderId - The ID of the sender.
 */
const FeedbackForm = ({ roomId, senderUsername, senderId }) => {
  const [feedbackContent, setFeedbackContent] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [messageType, setMessageType] = useState('text'); // 'text' or 'voice'
  const MAX_RECORDING_TIME = 60; // Maximum recording time in seconds
  
  const mediaRecorderRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Request microphone permission and start recording
  const startRecording = async () => {
    try {
      // Check if MediaRecorder is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Media recording is not supported in this browser');
      }

      // Check if MediaRecorder is available
      if (!window.MediaRecorder) {
        throw new Error('MediaRecorder API is not supported in this browser');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/wav'
      });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { 
          type: mediaRecorderRef.current.mimeType || 'audio/wav' 
        });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.onerror = (event) => {
        console.error('MediaRecorder error:', event.error);
        alert('Error during recording. Please try again.');
        stream.getTracks().forEach(track => track.stop());
        setIsRecording(false);
        clearInterval(recordingTimerRef.current);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      // Start timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 1;
          // Auto-stop recording when max time is reached
          if (newTime >= MAX_RECORDING_TIME) {
            stopRecording();
          }
          return newTime;
        });
      }, 1000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      if (error.name === 'NotAllowedError') {
        alert('Microphone access denied. Please allow microphone permissions and try again.');
      } else if (error.name === 'NotFoundError') {
        alert('No microphone found. Please connect a microphone and try again.');
      } else {
        alert(`Unable to access microphone: ${error.message}`);
      }
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(recordingTimerRef.current);
    }
  };

  // Cancel recording
  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(recordingTimerRef.current);
      setAudioBlob(null);
      setAudioUrl(null);
      setRecordingTime(0);
    }
  };

  // Convert blob to base64
  const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (messageType === 'text' && feedbackContent.trim()) {
      // Send text message
      socket.emit('newFeedback', {
        roomId,
        content: feedbackContent,
        audioContent: null,
        senderUsername,
        senderId,
      });
      setFeedbackContent('');
    } else if (messageType === 'voice' && audioBlob) {
      // Send voice message
      try {
        const base64Audio = await blobToBase64(audioBlob);
        socket.emit('newFeedback', {
          roomId,
          content: null,
          audioContent: base64Audio,
          senderUsername,
          senderId,
        });
        
        // Clean up
        setAudioBlob(null);
        setAudioUrl(null);
        setRecordingTime(0);
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
      } catch (error) {
        console.error('Error converting audio to base64:', error);
        alert('Error sending voice message. Please try again.');
      }
    }
  };

  // Format recording time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="feedback-form-container">
      {/* Message Type Toggle */}
      <div className="message-type-toggle">
        <button
          type="button"
          className={`toggle-btn ${messageType === 'text' ? 'active' : ''}`}
          onClick={() => setMessageType('text')}
        >
          📝 Text
        </button>
        <button
          type="button"
          className={`toggle-btn ${messageType === 'voice' ? 'active' : ''}`}
          onClick={() => setMessageType('voice')}
        >
          🎤 Voice
        </button>
      </div>

      {messageType === 'text' ? (
        // Text Message Form
        <form onSubmit={handleSubmit} className="form-group">
          <input
            type="text"
            value={feedbackContent}
            onChange={(e) => setFeedbackContent(e.target.value)}
            placeholder="Type your anonymous feedback here..."
            aria-label="Anonymous feedback input"
            maxLength="500"
          />
          <button type="submit" disabled={!feedbackContent.trim()}>
            Send Feedback
          </button>
        </form>
      ) : (
        // Voice Message Form
        <div className="voice-message-container">
          {!isRecording && !audioBlob && (
            <div className="voice-controls">
              <button
                type="button"
                onClick={startRecording}
                className="record-btn"
              >
                🎤 Start Recording
              </button>
            </div>
          )}

                     {isRecording && (
             <div className="recording-controls">
               <div className={`recording-indicator ${recordingTime >= MAX_RECORDING_TIME - 10 ? 'warning' : ''}`}>
                 <span className={`recording-dot ${recordingTime >= MAX_RECORDING_TIME - 10 ? 'warning' : ''}`}></span>
                 Recording... {formatTime(recordingTime)} / {formatTime(MAX_RECORDING_TIME)}
               </div>
              <div className="recording-buttons">
                <button
                  type="button"
                  onClick={stopRecording}
                  className="stop-btn"
                >
                  ⏹️ Stop
                </button>
                <button
                  type="button"
                  onClick={cancelRecording}
                  className="cancel-btn"
                >
                  ❌ Cancel
                </button>
              </div>
            </div>
          )}

          {audioBlob && !isRecording && (
            <div className="audio-preview">
              <audio controls src={audioUrl} className="audio-player" />
              <div className="audio-actions">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="send-audio-btn"
                >
                  📤 Send Voice Message
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAudioBlob(null);
                    setAudioUrl(null);
                    setRecordingTime(0);
                    if (audioUrl) {
                      URL.revokeObjectURL(audioUrl);
                    }
                  }}
                  className="cancel-audio-btn"
                >
                  ❌ Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeedbackForm;
