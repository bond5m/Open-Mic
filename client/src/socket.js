import { io } from 'socket.io-client';

const API_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}` 

console.log(API_BASE_URL);
const socket = io(API_BASE_URL);

socket.on('connect', () => {
  console.log('Connected to Socket.IO server:', socket.id);
});

socket.on('disconnect', () => {
  console.log('Disconnected from Socket.IO server');
});

socket.on('connect_error', (err) => {
  console.error('Socket.IO connection error:', err.message);
});

export default socket;
