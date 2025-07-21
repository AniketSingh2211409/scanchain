import React, { useState, useEffect } from "react";

const Friends = ({ account, contract, user }) => {
  const [allUsers, setAllUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState({});

  useEffect(() => {
    if (contract && user) {
      fetchData();
    }
  }, [contract, user]);

  const fetchData = async () => {
    try {
      const [usersAddresses, friendsAddresses] = await Promise.all([
        contract.getAllUsers(),
        contract.getFriends(account),
      ]);

      const users = await Promise.all(
        usersAddresses.map(async (address) => {
          const userData = await contract.getUser(address);
          return { ...userData, address };
        })
      );

      const friendsData = await Promise.all(
        friendsAddresses.map(async (address) => {
          const userData = await contract.getUser(address);
          return { ...userData, address };
        })
      );

      setAllUsers(users.filter((u) => u.address !== account));
      setFriends(friendsData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const addFriend = async (friendAddress) => {
    setAdding((prev) => ({ ...prev, [friendAddress]: true }));
    try {
      const tx = await contract.addFriend(friendAddress);
      await tx.wait();
      await fetchData();
    } catch (error) {
      console.error("Error adding friend:", error);
    } finally {
      setAdding((prev) => ({ ...prev, [friendAddress]: false }));
    }
  };

  const filteredUsers = allUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAlreadyFriend = (address) => {
    return friends.some((friend) => friend.address === address);
  };

  if (!user) {
    return (
      <div className="friends-page">
        <div className="no-user">
          <h2>Please register first</h2>
          <button onClick={() => (window.location.href = "/")}>
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="friends-page">
      <div className="friends-header">
        <h1>Friends & Connections</h1>
        <p>Connect with people on the blockchain</p>
      </div>

      <div className="search-section">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg
            className="search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="11"
              cy="11"
              r="8"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="m21 21-4.35-4.35"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="friends-content">
        <div className="current-friends">
          <h2>Your Friends ({friends.length})</h2>
          <div className="friends-grid">
            {friends.map((friend) => (
              <div key={friend.address} className="friend-card">
                <div className="friend-avatar">
                  {friend.avatar ? (
                    <img src={friend.avatar} alt={friend.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {friend.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <h3>{friend.name}</h3>
                <p>
                  {friend.address.slice(0, 6)}...{friend.address.slice(-4)}
                </p>
                <button
                  className="chat-btn"
                  onClick={() => (window.location.href = "/chat")}
                >
                  Chat
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="discover-users">
          <h2>Discover Users</h2>
          <div className="users-grid">
            {loading ? (
              <div className="loading">Loading users...</div>
            ) : (
              filteredUsers.map((user) => (
                <div key={user.address} className="user-card">
                  <div className="user-avatar">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h3>{user.name}</h3>
                  <p>
                    {user.address.slice(0, 6)}...{user.address.slice(-4)}
                  </p>
                  <button
                    className={`add-friend-btn ${
                      isAlreadyFriend(user.address) ? "added" : ""
                    }`}
                    onClick={() => addFriend(user.address)}
                    disabled={
                      adding[user.address] || isAlreadyFriend(user.address)
                    }
                  >
                    {adding[user.address]
                      ? "Adding..."
                      : isAlreadyFriend(user.address)
                      ? "Friends"
                      : "Add Friend"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Friends;
