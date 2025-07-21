import React, { useState } from "react";

const Profile = ({ account, contract, user, setUser }) => {
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [newAvatar, setNewAvatar] = useState(user?.avatar || "");
  const [updating, setUpdating] = useState(false);

  const updateProfile = async (e) => {
    e.preventDefault();
    if (!newName || !contract) return;

    setUpdating(true);
    try {
      // Note: This would require additional contract methods for updating profile
      // For now, we'll just update the local state
      setUser({ ...user, name: newName, avatar: newAvatar });
      setEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setUpdating(false);
    }
  };

  if (!user) {
    return (
      <div className="profile-page">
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
    <div className="profile-page">
      <div className="profile-header">
        <h1>Profile Settings</h1>
        <p>Manage your decentralized identity</p>
      </div>

      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                <div className="avatar-placeholder">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="avatar-upload">
              <button className="upload-btn">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M21 15V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="7,10 12,15 17,10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="12"
                    y1="15"
                    x2="12"
                    y2="3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Upload Avatar
              </button>
            </div>
          </div>

          <div className="profile-info">
            {editing ? (
              <form onSubmit={updateProfile} className="edit-form">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Avatar URL</label>
                  <input
                    type="url"
                    value={newAvatar}
                    onChange={(e) => setNewAvatar(e.target.value)}
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" disabled={updating}>
                    {updating ? "Updating..." : "Save Changes"}
                  </button>
                  <button type="button" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-details">
                <h2>{user.name}</h2>
                <p className="wallet-address">
                  <strong>Wallet:</strong> {account}
                </p>
                <button className="edit-btn" onClick={() => setEditing(true)}>
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat-card">
            <h3>0</h3>
            <p>Messages Sent</p>
          </div>
          <div className="stat-card">
            <h3>0</h3>
            <p>Friends</p>
          </div>
          <div className="stat-card">
            <h3>0</h3>
            <p>Chats</p>
          </div>
        </div>

        <div className="profile-actions">
          <div className="action-card">
            <h3>Privacy & Security</h3>
            <p>Your data is secured on the blockchain</p>
            <button className="action-btn">View Details</button>
          </div>
          <div className="action-card">
            <h3>Backup Wallet</h3>
            <p>Secure your wallet with backup phrase</p>
            <button className="action-btn">Backup Now</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
