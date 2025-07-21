import React, { useState, useEffect } from "react";
import "../styles/Home.css";

const Home = ({ account, contract, user, setUser, connectWallet }) => {
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [registering, setRegistering] = useState(false);
  const [stats, setStats] = useState({ totalUsers: 0, totalMessages: 0 });

  useEffect(() => {
    if (contract) {
      fetchStats();
    }
  }, [contract]);

  const fetchStats = async () => {
    try {
      const users = await contract.getAllUsers();
      setStats({ totalUsers: users.length, totalMessages: 0 });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const registerUser = async (e) => {
    e.preventDefault();
    if (!name || !contract) return;

    setRegistering(true);
    try {
      const tx = await contract.registerUser(name, avatar || "");
      await tx.wait();

      const userData = await contract.getUser(account);
      setUser(userData);

      setName("");
      setAvatar("");
    } catch (error) {
      console.error("Error registering user:", error);
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Welcome to <span className="gradient-text">ScanChain</span>
          </h1>
          <p className="hero-subtitle">
            Experience the future of decentralized messaging with blockchain
            technology
          </p>

          <div className="stats-container">
            <div className="stat-card">
              <h3>{stats.totalUsers}</h3>
              <p>Active Users</p>
            </div>
            <div className="stat-card">
              <h3>100%</h3>
              <p>Decentralized</p>
            </div>
            <div className="stat-card">
              <h3>∞</h3>
              <p>Possibilities</p>
            </div>
          </div>
        </div>

        <div className="hero-animation">
          <div className="floating-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
          </div>
        </div>
      </div>

      {!account ? (
        <div className="connect-section">
          <div className="connect-card">
            <h2>Connect Your Wallet</h2>
            <p>Connect your wallet to start chatting on the blockchain</p>
            <button className="connect-btn" onClick={connectWallet}>
              Connect Wallet
            </button>
          </div>
        </div>
      ) : !user ? (
        <div className="register-section">
          <div className="register-card">
            <h2>Create Your Profile</h2>
            <form onSubmit={registerUser}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your username"
                  required
                />
              </div>
              <div className="form-group">
                <label>Avatar URL (optional)</label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="Enter avatar URL"
                />
              </div>
              <button type="submit" disabled={registering}>
                {registering ? "Creating Profile..." : "Create Profile"}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="welcome-section">
          <div className="welcome-card">
            <h2>Welcome back, {user.name}!</h2>
            <p>Ready to start chatting?</p>
            <div className="action-buttons">
              <button
                className="action-btn primary"
                onClick={() => (window.location.href = "/chat")}
              >
                Start Chatting
              </button>
              <button
                className="action-btn secondary"
                onClick={() => (window.location.href = "/friends")}
              >
                Find Friends
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="features-section">
        <h2>Why Choose ScanChain?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Secure & Private</h3>
            <p>Your messages are encrypted and stored on the blockchain</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Decentralized</h3>
            <p>No central authority controls your data</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Fast & Reliable</h3>
            <p>Built on Ethereum for speed and reliability</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💎</div>
            <h3>Own Your Data</h3>
            <p>You have complete control over your information</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
