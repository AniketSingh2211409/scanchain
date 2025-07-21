// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SecureUnifiedChatApp {
    struct User {
        string name;
        string avatar;
        address userAddress;
        bool exists;
        uint256 trustScore;
    }

    struct Message {
        address sender;
        address receiver;
        string content;
        string contentType;      // "text", "image", etc.
        string securityStatus;   // "clean", "threat", "scanning"
        string threatDetails;
        uint256 timestamp;
        bool isRead;
        bool isBlocked;
    }

    struct Chat {
        address user1;
        address user2;
        uint256 lastMessageTime;
        uint256 messageCount;
    }

    struct SecurityReport {
        string messageHash;
        bool isClean;
        string threatType;
        string aiProvider;
        uint256 scanTimestamp;
    }

    mapping(address => User) public users;
    mapping(bytes32 => Message[]) public chatMessages;
    mapping(address => address[]) public userFriends;
    mapping(bytes32 => Chat) public chats;
    mapping(string => SecurityReport) public securityReports;

    address[] public allUsers;
    address public owner;

    event UserRegistered(address indexed userAddress, string name);
    event MessageSent(address indexed from, address indexed to, string contentHash, string securityStatus);
    event FriendAdded(address indexed user, address indexed friend);
    event ThreatDetected(address indexed from, address indexed to, string threatType);
    event SecurityScanCompleted(string messageHash, bool isClean);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    modifier onlyRegisteredUser() {
        require(users[msg.sender].exists, "User not registered");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerUser(string memory _name, string memory _avatar) public {
        require(!users[msg.sender].exists, "User already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");

        users[msg.sender] = User({
            name: _name,
            avatar: _avatar,
            userAddress: msg.sender,
            exists: true,
            trustScore: 100
        });

        allUsers.push(msg.sender);
        emit UserRegistered(msg.sender, _name);
    }

    function sendSecureMessage(
        address _to,
        string memory _content,
        string memory _contentType,
        string memory _contentHash,
        string memory _securityStatus
    ) public onlyRegisteredUser {
        require(users[_to].exists, "Recipient not registered");
        require(bytes(_content).length > 0, "Message cannot be empty");

        bytes32 chatKey = getChatKey(msg.sender, _to);
        bool isBlocked = keccak256(bytes(_securityStatus)) == keccak256(bytes("threat"));

        string memory finalContent = _content;
        string memory threatDetails = "";

        if (isBlocked) {
            finalContent = unicode"⚠️ SECURITY ALERT: The sender tried to send content flagged as harmful.";
            threatDetails = "Blocked due to threat detection.";
            if (users[msg.sender].trustScore > 10) {
                users[msg.sender].trustScore -= 10;
            }
            emit ThreatDetected(msg.sender, _to, "malware_detected");
        } else {
            if (users[msg.sender].trustScore < 100) {
                users[msg.sender].trustScore += 1;
            }
        }

        chatMessages[chatKey].push(Message({
            sender: msg.sender,
            receiver: _to,
            content: finalContent,
            contentType: _contentType,
            securityStatus: _securityStatus,
            threatDetails: threatDetails,
            timestamp: block.timestamp,
            isRead: false,
            isBlocked: isBlocked
        }));

        // Update chat info
        if (chats[chatKey].user1 == address(0)) {
            chats[chatKey] = Chat({
                user1: msg.sender,
                user2: _to,
                lastMessageTime: block.timestamp,
                messageCount: 1
            });
        } else {
            chats[chatKey].lastMessageTime = block.timestamp;
            chats[chatKey].messageCount++;
        }

        emit MessageSent(msg.sender, _to, _contentHash, _securityStatus);
    }

    function updateSecurityReport(
        string memory _messageHash,
        bool _isClean,
        string memory _threatType,
        string memory _aiProvider
    ) public onlyOwner {
        securityReports[_messageHash] = SecurityReport({
            messageHash: _messageHash,
            isClean: _isClean,
            threatType: _threatType,
            aiProvider: _aiProvider,
            scanTimestamp: block.timestamp
        });

        emit SecurityScanCompleted(_messageHash, _isClean);
    }

    function addFriend(address _friend) public onlyRegisteredUser {
        require(users[_friend].exists, "Friend not registered");
        require(_friend != msg.sender, "Cannot add yourself");
        userFriends[msg.sender].push(_friend);
        userFriends[_friend].push(msg.sender);
        emit FriendAdded(msg.sender, _friend);
    }

    function markMessagesAsRead(address _otherUser) public onlyRegisteredUser {
        bytes32 chatKey = getChatKey(msg.sender, _otherUser);
        Message[] storage messages = chatMessages[chatKey];
        for (uint i = 0; i < messages.length; i++) {
            if (messages[i].receiver == msg.sender) {
                messages[i].isRead = true;
            }
        }
    }

    function getUser(address _user) public view returns (User memory) {
        return users[_user];
    }

    function getUserTrustScore(address _user) public view returns (uint256) {
        return users[_user].trustScore;
    }

    function getChatMessages(address _otherUser) public view returns (Message[] memory) {
        bytes32 chatKey = getChatKey(msg.sender, _otherUser);
        return chatMessages[chatKey];
    }

    function getFriends(address _user) public view returns (address[] memory) {
        return userFriends[_user];
    }

    function getAllUsers() public view returns (address[] memory) {
        return allUsers;
    }

    function getChatKey(address _user1, address _user2) internal pure returns (bytes32) {
        return _user1 < _user2
            ? keccak256(abi.encodePacked(_user1, _user2))
            : keccak256(abi.encodePacked(_user2, _user1));
    }
}
