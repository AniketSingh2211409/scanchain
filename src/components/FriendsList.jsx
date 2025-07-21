import React from "react";

const FriendsList = ({ friends, selectedFriend, onSelectFriend }) => {
  return (
    <div className="friends-list">
      <div className="friends-header">
        <h2>Conversations</h2>
        <button className="new-chat-btn">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 5V19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="friends-container">
        {friends.length === 0 ? (
          <div className="no-friends">
            <p>No friends yet. Start by adding some friends!</p>
            <button onClick={() => (window.location.href = "/friends")}>
              Find Friends
            </button>
          </div>
        ) : (
          friends.map((friend) => (
            <div
              key={friend.address}
              className={`friend-item ${
                selectedFriend?.address === friend.address ? "active" : ""
              }`}
              onClick={() => onSelectFriend(friend)}
            >
              <div className="friend-avatar">
                {friend.avatar ? (
                  <img src={friend.avatar} alt={friend.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {friend.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="friend-info">
                <h4>{friend.name}</h4>
                <p className="friend-address">
                  {friend.address.slice(0, 6)}...{friend.address.slice(-4)}
                </p>
              </div>
              <div className="friend-status">
                <div className="status-indicator online"></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FriendsList;
