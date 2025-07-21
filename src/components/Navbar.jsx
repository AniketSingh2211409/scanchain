import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const Navbar = ({ account, user, connectWallet }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-text">ScanChain</span>
        </Link>

        <div className={`nav-menu ${isOpen ? "active" : ""}`}>
          <Link
            to="/"
            className={`nav-link ${isActive("/") ? "active" : ""}`}
            onClick={() => setIsOpen(false)}
          >
            Home
          </Link>
          {user && (
            <>
              <Link
                to="/chat"
                className={`nav-link ${isActive("/chat") ? "active" : ""}`}
                onClick={() => setIsOpen(false)}
              >
                Chat
              </Link>
              <Link
                to="/friends"
                className={`nav-link ${isActive("/friends") ? "active" : ""}`}
                onClick={() => setIsOpen(false)}
              >
                Friends
              </Link>
              <Link
                to="/profile"
                className={`nav-link ${isActive("/profile") ? "active" : ""}`}
                onClick={() => setIsOpen(false)}
              >
                Profile
              </Link>
            </>
          )}
        </div>

        <div className="nav-actions">
          {account ? (
            <div className="user-info">
              <div className="user-avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
              </div>
              <span className="user-address">
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
            </div>
          ) : (
            <button className="connect-wallet-btn" onClick={connectWallet}>
              Connect Wallet
            </button>
          )}
        </div>

        <div className="nav-toggle" onClick={() => setIsOpen(!isOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
