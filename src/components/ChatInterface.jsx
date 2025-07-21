import React, { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { SecurityService } from "../utils/securityService";

const ChatInterface = ({
  selectedFriend,
  messages,
  newMessage,
  setNewMessage,
  sendMessage,
  sending,
  user,
  messagesEndRef,
  contract,
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [securityAlert, setSecurityAlert] = useState("");
  const [securityServiceStatus, setSecurityServiceStatus] =
    useState("checking");

  useEffect(() => {
    checkSecurityService();
  }, []);

  const checkSecurityService = async () => {
    try {
      const health = await SecurityService.checkServiceHealth();
      setSecurityServiceStatus(
        health.status === "healthy" ? "active" : "inactive"
      );
    } catch (error) {
      setSecurityServiceStatus("inactive");
    }
  };

  const formatTime = (timestamp) => {
    return formatDistanceToNow(new Date(timestamp * 1000), { addSuffix: true });
  };

  const handleSecureSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedFriend || sending || scanning) return;

    setScanning(true);
    setSecurityAlert("");

    try {
      // Step 1: Scan message with AI
      console.log("🔍 Scanning message for threats...");
      const scanResult = await SecurityService.scanMessage(
        newMessage,
        user.userAddress,
        selectedFriend.address
      );

      console.log("Security scan result:", scanResult);

      if (!scanResult.success) {
        setSecurityAlert(
          "⚠️ Security scan failed. Message blocked for safety."
        );
        return;
      }

      // Step 2: Check if message contains threats
      if (scanResult.securityStatus === "threat") {
        const threatMsg = SecurityService.formatThreatMessage(
          scanResult.scanResult.threatType,
          scanResult.scanResult.details
        );
        setSecurityAlert(`🛡️ Message blocked: ${threatMsg}`);

        // Still send to blockchain but marked as threat (receiver gets warning message)
        await sendSecureMessageToBlockchain({
          content: newMessage,
          contentType: "text",
          securityStatus: "threat",
          threatType: scanResult.scanResult.threatType,
          scanResult: scanResult.scanResult,
        });

        setNewMessage("");
        return;
      }

      // Step 3: Send clean message to blockchain
      await sendSecureMessageToBlockchain({
        content: newMessage,
        contentType: "text",
        securityStatus: "clean",
        scanResult: scanResult.scanResult,
      });

      setNewMessage("");
      setSecurityAlert("✅ Message sent securely!");
      setTimeout(() => setSecurityAlert(""), 3000);
    } catch (error) {
      console.error("Secure message sending error:", error);
      setSecurityAlert("❌ Failed to send message securely. Please try again.");
    } finally {
      setScanning(false);
    }
  };

  const sendSecureMessageToBlockchain = async (messageData) => {
    try {
      const contentHash = crypto.subtle
        ? await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(messageData.content)
          )
        : messageData.content.length.toString();

      const tx = await contract.sendSecureMessage(
        selectedFriend.address,
        messageData.content,
        messageData.contentType,
        Array.from(new Uint8Array(contentHash))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join(""),
        messageData.securityStatus
      );

      await tx.wait();
      console.log("✅ Message sent to blockchain:", tx.hash);
    } catch (error) {
      console.error("Blockchain sending error:", error);
      throw new Error("Failed to send message to blockchain");
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // File size check (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        setSecurityAlert("📁 File too large. Maximum size is 50MB.");
        return;
      }

      // File type validation
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "video/mp4",
        "video/webm",
        "video/ogg",
        "application/pdf",
        "text/plain",
      ];

      if (!allowedTypes.includes(file.type)) {
        setSecurityAlert(
          "📁 File type not supported. Allowed: Images, Videos, PDF, Text files."
        );
        return;
      }

      setSelectedFile(file);
      setSecurityAlert("");
    }
  };

  const handleFileSend = async () => {
    if (!selectedFile || !selectedFriend || scanning) return;

    setScanning(true);
    setSecurityAlert("");

    try {
      console.log("🔍 Scanning file for security threats...");
      const scanResult = await SecurityService.scanFile(
        selectedFile,
        user.userAddress,
        selectedFriend.address
      );

      console.log("File scan result:", scanResult);

      if (!scanResult.success) {
        setSecurityAlert(
          "⚠️ File security scan failed. File blocked for safety."
        );
        setSelectedFile(null);
        return;
      }

      if (scanResult.securityStatus === "threat") {
        const threatMsg = SecurityService.formatThreatMessage(
          scanResult.scanResult.threatType,
          scanResult.scanResult.details
        );
        setSecurityAlert(`🛡️ File blocked: ${threatMsg}`);
        setSelectedFile(null);
        return;
      }

      // For demo purposes, we'll store file info rather than actual file
      const fileContent = `📎 ${selectedFile.name} (${(
        selectedFile.size /
        1024 /
        1024
      ).toFixed(2)}MB) - Security Verified ✅`;

      await sendSecureMessageToBlockchain({
        content: fileContent,
        contentType: selectedFile.type.startsWith("image/")
          ? "image"
          : selectedFile.type.startsWith("video/")
          ? "video"
          : "file",
        securityStatus: "clean",
        scanResult: scanResult.scanResult,
      });

      setSelectedFile(null);
      setSecurityAlert("✅ File sent securely!");
      setTimeout(() => setSecurityAlert(""), 3000);
    } catch (error) {
      console.error("Secure file sending error:", error);
      setSecurityAlert("❌ Failed to send file securely. Please try again.");
      setSelectedFile(null);
    } finally {
      setScanning(false);
    }
  };

  const getMessageSecurityIcon = (message) => {
    if (message.isBlocked) return "🚫";
    if (message.securityStatus === "clean") return "🛡️";
    if (message.securityStatus === "scanning") return "🔍";
    return "";
  };

  const getSecurityStatusText = (message) => {
    if (message.isBlocked) return "BLOCKED";
    if (message.securityStatus === "clean") return "VERIFIED";
    if (message.securityStatus === "scanning") return "SCANNING";
    return "";
  };

  const getMessageClass = (message) => {
    let baseClass = `message ${
      message.sender === user.userAddress ? "sent" : "received"
    }`;
    if (message.isBlocked) baseClass += " blocked-message";
    else if (message.securityStatus === "clean")
      baseClass += " verified-message";
    return baseClass;
  };

  return (
    <div className="chat-interface">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="friend-info">
          <div className="friend-avatar">
            {selectedFriend.avatar ? (
              <img src={selectedFriend.avatar} alt={selectedFriend.name} />
            ) : (
              <div className="avatar-placeholder">
                {selectedFriend.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="friend-details">
            <h3>{selectedFriend.name}</h3>
            <p className="friend-address">
              {selectedFriend.address.slice(0, 6)}...
              {selectedFriend.address.slice(-4)}
            </p>
            <div className={`security-indicator ${securityServiceStatus}`}>
              {securityServiceStatus === "active"
                ? "🛡️ AI Security: Active"
                : securityServiceStatus === "inactive"
                ? "⚠️ Security: Limited"
                : "🔄 Security: Checking..."}
            </div>
          </div>
        </div>
        <div className="chat-actions">
          <button
            className="action-btn"
            title="Security Info"
            onClick={checkSecurityService}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="messages-container">
        <div className="messages-list">
          {messages.map((message, index) => (
            <div key={index} className={getMessageClass(message)}>
              <div className="message-content">
                <p>{message.content}</p>
                <div className="message-meta">
                  <span className="message-time">
                    {formatTime(message.timestamp)}
                  </span>
                  <span className="security-status">
                    {getMessageSecurityIcon(message)}{" "}
                    {getSecurityStatusText(message)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Security Alert */}
      {securityAlert && (
        <div
          className={`security-alert ${
            securityAlert.includes("✅")
              ? "success"
              : securityAlert.includes("🛡️")
              ? "warning"
              : "error"
          }`}
        >
          <div className="alert-content">
            <span>{securityAlert}</span>
            <button onClick={() => setSecurityAlert("")}>×</button>
          </div>
        </div>
      )}

      {/* File Preview */}
      {selectedFile && (
        <div className="file-preview">
          <div className="file-info">
            <div className="file-details">
              <span className="file-name">📁 {selectedFile.name}</span>
              <span className="file-size">
                ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </span>
              <span className="file-type">{selectedFile.type}</span>
            </div>
            <div className="file-actions">
              <button
                onClick={handleFileSend}
                disabled={scanning}
                className="send-file-btn"
              >
                {scanning ? "🔍 Scanning..." : "📤 Send Securely"}
              </button>
              <button
                onClick={() => setSelectedFile(null)}
                className="cancel-file-btn"
              >
                ❌
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Input Form */}
      <form className="message-input-form" onSubmit={handleSecureSendMessage}>
        <div className="input-container">
          <input
            type="file"
            id="file-input"
            onChange={handleFileSelect}
            style={{ display: "none" }}
            accept="image/*,video/*,.pdf,.txt"
          />
          <button
            type="button"
            className="file-btn"
            onClick={() => document.getElementById("file-input").click()}
            disabled={scanning}
            title="Attach file (with security scanning)"
          >
            📎
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={
              scanning
                ? "🔍 Scanning for security threats..."
                : securityServiceStatus === "active"
                ? "Type a secure message..."
                : "Type a message (basic security only)..."
            }
            disabled={sending || scanning}
            maxLength={10000}
          />
          <button
            type="submit"
            disabled={sending || scanning || !newMessage.trim()}
            title="Send with AI security scanning"
          >
            {scanning ? (
              <div className="scanning-indicator">🔍</div>
            ) : sending ? (
              <div className="sending-spinner"></div>
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 21L23 12L2 3V10L17 12L2 14V21Z"
                  fill="currentColor"
                />
              </svg>
            )}
          </button>
        </div>
        <div className="security-status-bar">
          🛡️ Messages protected by AI security scanning
          {securityServiceStatus === "active" &&
            " (OpenAI + Pattern Detection)"}
          {securityServiceStatus === "inactive" && " (Basic protection only)"}
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
