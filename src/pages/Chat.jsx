import React, { useState, useEffect, useRef } from "react";
import ChatInterface from "../components/ChatInterface";
import FriendsList from "../components/FriendsList";
import "../styles/Chat.css";

const Chat = ({ account, contract, user }) => {
  const [friends, setFriends] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (contract && user) {
      fetchFriends();
    }
  }, [contract, user]);

  useEffect(() => {
    if (selectedFriend) {
      fetchMessages();
    }
  }, [selectedFriend]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchFriends = async () => {
    try {
      const friendAddresses = await contract.getFriends(account);
      const friendsData = await Promise.all(
        friendAddresses.map(async (address) => {
          const userData = await contract.getUser(address);
          return { ...userData, address };
        })
      );
      setFriends(friendsData);
    } catch (error) {
      console.error("Error fetching friends:", error);
    }
  };

  const fetchMessages = async () => {
    try {
      const chatMessages = await contract.getChatMessages(
        selectedFriend.address
      );
      setMessages(chatMessages);
      await contract.markMessagesAsRead(selectedFriend.address);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedFriend || sending) return;

    setSending(true);
    try {
      const tx = await contract.sendMessage(selectedFriend.address, newMessage);
      await tx.wait();

      setNewMessage("");
      await fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return (
      <div className="chat-container">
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
    <div className="chat-container">
      <div className="chat-sidebar">
        <FriendsList
          friends={friends}
          selectedFriend={selectedFriend}
          onSelectFriend={setSelectedFriend}
        />
      </div>

      <div className="chat-main">
        {selectedFriend ? (
          <ChatInterface
            selectedFriend={selectedFriend}
            messages={messages}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            sendMessage={sendMessage}
            sending={sending}
            user={user}
            messagesEndRef={messagesEndRef}
            contract={contract}
          />
        ) : (
          <div className="no-chat-selected">
            <div className="no-chat-content">
              <h2>Select a friend to start chatting</h2>
              <p>
                Choose someone from your friends list to begin a conversation
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
