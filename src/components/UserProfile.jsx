import React, { useState, useEffect } from "react";

const UserProfile = ({
  user,
  account,
  contract,
  isOwnProfile = false,
  onClose,
}) => {
  const [userStats, setUserStats] = useState({
    messagesSent: 0,
    friendsCount: 0,
    joinDate: null,
  });
  const [loading, setLoading] = useState(true);
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    if (contract && user) {
      fetchUserStats();
    }
  }, [contract, user]);

  const fetchUserStats = async () => {
    try {
      setLoading(true);

      // Fetch friends
      const friendsAddresses = await contract.getFriends(user.userAddress);
      const friendsData = await Promise.all(
        friendsAddresses.map(async (address) => {
          const userData = await contract.getUser(address);
          return { ...userData, address };
        })
      );

      setFriends(friendsData);
      setUserStats({
        messagesSent: 0, // This would need to be tracked in the contract
        friendsCount: friendsData.length,
        joinDate: new Date(), // This would need to be stored in the contract
      });
    } catch (error) {
      console.error("Error fetching user stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const addFriend = async () => {
    try {
      const tx = await contract.addFriend(user.userAddress);
      await tx.wait();

      // Refresh stats after adding friend
      await fetchUserStats();

      // You might want to show a success message here
      alert("Friend added successfully!");
    } catch (error) {
      console.error("Error adding friend:", error);
      alert("Error adding friend. Please try again.");
    }
  };

  const isAlreadyFriend = () => {
    return friends.some((friend) => friend.address === account);
  };

  const startChat = () => {
    // Navigate to chat with this user
    window.location.href = `/chat?user=${user.userAddress}`;
  };

  return (
    <div className="user-profile-overlay">
      <div className="user-profile-modal">
        <div className="profile-header">
          <button className="close-btn" onClick={onClose}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6 6L18 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="profile-content">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                <div className="avatar-placeholder-large">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="profile-info">
              <h2>{user.name}</h2>
              <p className="user-address">{user.userAddress}</p>
              <div className="profile-actions">
                {!isOwnProfile && (
                  <>
                    <button className="btn btn-primary" onClick={startChat}>
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Message
                    </button>
                    <button
                      className={`btn ${
                        isAlreadyFriend() ? "btn-secondary" : "btn-outline"
                      }`}
                      onClick={addFriend}
                      disabled={isAlreadyFriend()}
                    >
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H6C4.93913 15 3.92172 15.4214 3.17157 16.1716C2.42143 16.9217 2 17.9391 2 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="9"
                          cy="7"
                          r="4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M19 8V14"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M22 11H16"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      {isAlreadyFriend() ? "Friends" : "Add Friend"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <div className="stat-icon">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="stat-info">
                <h3>{userStats.messagesSent}</h3>
                <p>Messages Sent</p>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-icon">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="9"
                    cy="7"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M23 21V19C23 18.1645 22.7155 17.3541 22.2094 16.6977C21.7033 16.0413 20.9983 15.5759 20.2 15.3727"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="stat-info">
                <h3>{userStats.friendsCount}</h3>
                <p>Friends</p>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-icon">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="18"
                    rx="2"
                    ry="2"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <line
                    x1="16"
                    y1="2"
                    x2="16"
                    y2="6"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <line
                    x1="8"
                    y1="2"
                    x2="8"
                    y2="6"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <line
                    x1="3"
                    y1="10"
                    x2="21"
                    y2="10"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <div className="stat-info">
                <h3>Member</h3>
                <p>
                  Since{" "}
                  {userStats.joinDate
                    ? userStats.joinDate.toLocaleDateString()
                    : "Recently"}
                </p>
              </div>
            </div>
          </div>

          {friends.length > 0 && (
            <div className="mutual-friends">
              <h3>Friends ({friends.length})</h3>
              <div className="friends-grid">
                {friends.slice(0, 6).map((friend) => (
                  <div key={friend.address} className="friend-item-small">
                    <div className="friend-avatar-small">
                      {friend.avatar ? (
                        <img src={friend.avatar} alt={friend.name} />
                      ) : (
                        <div className="avatar-placeholder-small">
                          {friend.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <span>{friend.name}</span>
                  </div>
                ))}
                {friends.length > 6 && (
                  <div className="more-friends">+{friends.length - 6} more</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
