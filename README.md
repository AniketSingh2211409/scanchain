💬 ScanChain

Decentralized | Secure | Trust-Based | AI-Powered Messaging

⸻

🔗 Live Demo / Docs: Coming Soon

⸻

A fully decentralized and secure chat application built on the Ethereum blockchain using Solidity smart contracts and a React-based frontend. It leverages AI-based threat detection and trust scoring to ensure user safety. Messages are scanned and stored on-chain to maintain integrity and reliability.

⸻

📑 Table of Contents
	•	Features
	•	Architecture
	•	Getting Started
	•	Smart Contract
	•	Frontend
	•	Security & Trust
	•	Events
	•	Contributing
	•	License
	•	Contact

⸻

✨ Features
	•	✅ On-chain user registration (name, avatar)
	•	👥 Friend management with mutual consent
	•	🔒 Secure AI-scanned messaging (threat detection)
	•	⚠ Block messages flagged as threats
	•	🧠 Trust scoring system for reputation tracking
	•	📝 Message content hashing for verification
	•	📎 File attachment support
	•	🔁 Read receipts, message status indicators
	•	📱 Responsive React frontend

⸻

🏛 Architecture

🧾 Smart Contract (Solidity)
	•	User, Message, Friend, and SecurityReport structs
	•	Mappings for storing relationships and interactions
	•	Functions:
	•	registerUser(...)
	•	addFriend(...)
	•	sendSecureMessage(...)
	•	updateSecurityReport(...)
	•	markMessagesAsRead(...)
	•	Trust system penalizes users for malicious content

💻 Frontend (React)
	•	Built with Create React App
	•	Integrated with Ethers.js/Web3.js
	•	Handles wallet connection (MetaMask)
	•	SecurityService scans content before sending
	•	UI components:
	•	ChatInterface
	•	FriendsList
	•	Chat

⸻

🚀 Getting Started

🔧 Prerequisites
	•	Node.js and npm
	•	Ethereum wallet (MetaMask)
	•	Solidity (>=0.8.0)
	•	Hardhat or Remix for contract deployment
	•	React app (create-react-app setup)

⸻

🛠 Installation & Setup
	1.	Clone the Repository

git clone https://github.com/nipurkumar/ScanChain.git
cd ScanChain


	2.	Install Frontend Dependencies

cd frontend
npm install


	3.	Deploy the Smart Contract
	•	Use Hardhat/Truffle/Remix to deploy SecureUnifiedChatApp.sol
	•	Note down the contract address and ABI
	4.	Configure the Frontend
	•	In .env file inside frontend, update:

REACT_APP_CONTRACT_ADDRESS=0xYourDeployedAddress
REACT_APP_NETWORK=goerli (or your custom network)


	5.	Start the App

npm start



⸻

📜 Smart Contract Overview

Contract Name: SecureUnifiedChatApp

Key Functions:

registerUser(string name, string avatar);
sendSecureMessage(address to, string content, string contentType, string contentHash, string securityStatus);
addFriend(address friend);
markMessagesAsRead(address user);
updateSecurityReport(string messageHash, bool isClean, string threatType, string aiProvider);


⸻

🎨 Frontend Modules
	•	ChatInterface: Full messaging UI with input, attachments
	•	FriendsList: Displays friends and interactions
	•	SecurityService: External AI-based scanning before message is sent
	•	ContextProvider: Manages global state (wallet, contract, messages)

⸻

🔐 Security & Trust
	•	Uses AI service to scan content before submission to blockchain
	•	Flags, blocks, and logs any threatening or spam messages
	•	Trust score system lowers reliability for malicious users
	•	Message hashes are stored for verification and audit
	•	Only contract owner (AI service) can update threat records

⸻

⚙ Events Emitted

UserRegistered(address userAddress, string name);
MessageSent(address from, address to, string contentHash, string securityStatus);
FriendAdded(address user, address friend);
ThreatDetected(address from, address to, string threatType);
SecurityScanCompleted(string messageHash, bool isClean);


⸻

🤝 Contributing

Want to improve the project? Awesome!
	•	Fork the repo
	•	Make your changes
	•	Open a Pull Request

⸻

📄 License

MIT License — See the LICENSE file for full details.

⸻

📬 Contact

For support, queries, or collaboration:
	•	GitHub Issues
	•	Email: coming soon

⸻

Built with ❤ by Team ScanChain
