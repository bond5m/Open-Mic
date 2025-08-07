import React from 'react';
import './UsersInRoomList.css'; // For styling the user list

/**
 * UsersInRoomList component displays a list of usernames currently in the room.
 * @param {object} props - Component props.
 * @param {Array<string>} props.users - An array of usernames (strings).
 */
const UsersInRoomList = ({ users }) => {
  return (
    <div className="users-in-room-container">
      <h3>Users in this Room ({users.length})</h3>
      {users.length === 0 ? (
        <p>No other users currently online.</p>
      ) : (
        <ul className="users-list">
          {users.map((username, index) => (
            <li key={index} className="user-item">
              {username}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default UsersInRoomList;
