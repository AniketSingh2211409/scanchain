# 💬 SecureUnifiedChatApp

---

🔗 **Live Demo / Documentation:** [Coming Soon](Coming Soon)

---

A decentralized, secure, and trust-based unified chat application built on Ethereum blockchain using Solidity smart contracts and React frontend. Messages are scanned with AI-powered security checks before being sent and stored on-chain, ensuring threat detection and trust scoring for users.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Smart Contract](#smart-contract)
- [Frontend](#frontend)
- [Security & Trust](#security--trust)
- [Events](#events)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **User registration** with profile (name, avatar) on-chain
- **Friend management** with bi-directional friendship on blockchain
- **Secure messaging** with AI-based threat detection and trust scoring
- Messages flagged as threats are blocked and senders penalized
- Message content hashes stored on-chain for integrity and audit
- Read receipts and message blocking based on security status
- Chat conversations with timestamp and metadata
- Frontend React interface with file attachment and security scanning

---

## Architecture

### Smart Contract (Solidity)

- User, Message, Chat, and SecurityReport structs
- Mappings for user data, chat messages, friends, and reports
- Functions for registration, sending messages, adding friends, marking read
- Trust score mechanism penalizes users sending harmful content
- Security reports updated by contract owner (trusted AI service)

### Frontend (React)

- React app to interact with contract via Ethers.js/Web3
- AI-powered SecurityService to scan messages/files before sending
- UI components: ChatInterface, FriendsList, message input with file upload
- Real-time chat with message status indicators and alerts

---

## Getting Started

### Prerequisites

- Node.js & npm/yarn
- MetaMask or other Ethereum wallet
- Local Ethereum node or testnet access (e.g., Hardhat, Ganache, Goerli)
- Solidity compiler (>=0.8.0)
- React environment setup (create-react-app or similar)

### Installation

1. Clone the repo
   ```bash
   git clone https://github.com/nipurkumar/ScanChain.git
   cd ScanChain
   ```

````

2. Install frontend dependencies

   ```bash
   cd frontend
   npm install
   ```

3. Deploy the smart contract
   Use Hardhat/Truffle or Remix IDE to deploy `ChatApp.sol`
   Save the deployed contract address and ABI for frontend usage.

4. Configure the frontend

   * Update contract address and ABI in frontend config/context
   * Connect your wallet to the deployed network

5. Run the React app

   ```bash
   npm start
   ```

---

## Smart Contract

* Solidity version: `^0.8.0`
* Contract: `SecureUnifiedChatApp.sol`
* Key functions:

  * `registerUser(string name, string avatar)`
  * `sendSecureMessage(address to, string content, string contentType, string contentHash, string securityStatus)`
  * `addFriend(address friend)`
  * `markMessagesAsRead(address otherUser)`
  * `updateSecurityReport(string messageHash, bool isClean, string threatType, string aiProvider)`

---

## Frontend

* React components:

  * `ChatInterface` — main chat UI with message input, security scanning, file attachments
  * `FriendsList` — displays user’s friends
  * `Chat` — main page managing state, fetching friends, messages, and rendering components

* Security scanning handled by `SecurityService` util, integrates AI and pattern detection

---

## Security & Trust

* Messages scanned with external AI security service before blockchain submission
* Messages flagged as threats are blocked, replaced with alert text, and sender’s trust score decreases
* Trust scores influence user reliability on the platform
* Message hashes stored on-chain to verify content integrity
* Contract owner can update security reports for audit and tracking

---

## Events

* `UserRegistered(address userAddress, string name)`
* `MessageSent(address from, address to, string contentHash, string securityStatus)`
* `FriendAdded(address user, address friend)`
* `ThreatDetected(address from, address to, string threatType)`
* `SecurityScanCompleted(string messageHash, bool isClean)`

---

## Contributing

Contributions are welcome!
Please fork the repository and open a pull request for any improvements or bug fixes.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## Contact

For questions or support, please open an issue or contact the maintainer.

---

*Built with ❤️ by \[Team ScanChain]*
````
