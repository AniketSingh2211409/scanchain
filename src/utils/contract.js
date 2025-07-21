import { ethers } from "ethers";

// Replace with your deployed contract address
const CONTRACT_ADDRESS = "0x94d8EbDc80C0B0e5E928406EA2512A2066ab8f44"; // Add your contract address here

// Contract ABI (Application Binary Interface)
const CONTRACT_ABI = [
  {
    inputs: [
      {
        internalType: "string",
        name: "_name",
        type: "string",
      },
      {
        internalType: "string",
        name: "_avatar",
        type: "string",
      },
    ],
    name: "registerUser",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_to",
        type: "address",
      },
      {
        internalType: "string",
        name: "_content",
        type: "string",
      },
    ],
    name: "sendMessage",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_friend",
        type: "address",
      },
    ],
    name: "addFriend",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_otherUser",
        type: "address",
      },
    ],
    name: "getChatMessages",
    outputs: [
      {
        components: [
          {
            internalType: "address",
            name: "sender",
            type: "address",
          },
          {
            internalType: "address",
            name: "receiver",
            type: "address",
          },
          {
            internalType: "string",
            name: "content",
            type: "string",
          },
          {
            internalType: "uint256",
            name: "timestamp",
            type: "uint256",
          },
          {
            internalType: "bool",
            name: "isRead",
            type: "bool",
          },
        ],
        internalType: "struct ChatApp.Message[]",
        name: "",
        type: "tuple[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_user",
        type: "address",
      },
    ],
    name: "getFriends",
    outputs: [
      {
        internalType: "address[]",
        name: "",
        type: "address[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getAllUsers",
    outputs: [
      {
        internalType: "address[]",
        name: "",
        type: "address[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_userAddress",
        type: "address",
      },
    ],
    name: "getUser",
    outputs: [
      {
        components: [
          {
            internalType: "string",
            name: "name",
            type: "string",
          },
          {
            internalType: "string",
            name: "avatar",
            type: "string",
          },
          {
            internalType: "address",
            name: "userAddress",
            type: "address",
          },
          {
            internalType: "bool",
            name: "exists",
            type: "bool",
          },
        ],
        internalType: "struct ChatApp.User",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      {
        internalType: "address",
        name: "_otherUser",
        type: "address",
      },
    ],
    name: "markMessagesAsRead",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "userAddress",
        type: "address",
      },
      {
        indexed: false,
        internalType: "string",
        name: "name",
        type: "string",
      },
    ],
    name: "UserRegistered",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "from",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "to",
        type: "address",
      },
      {
        indexed: false,
        internalType: "string",
        name: "content",
        type: "string",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "timestamp",
        type: "uint256",
      },
    ],
    name: "MessageSent",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "friend",
        type: "address",
      },
    ],
    name: "FriendAdded",
    type: "event",
  },
  {
    inputs: [
      { internalType: "address", name: "_to", type: "address" },
      { internalType: "string", name: "_content", type: "string" },
      { internalType: "string", name: "_contentType", type: "string" },
      { internalType: "string", name: "_contentHash", type: "string" },
      { internalType: "string", name: "_securityStatus", type: "string" },
    ],
    name: "sendSecureMessage",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "_user", type: "address" }],
    name: "getUserTrustScore",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
];

export const getContract = (signerOrProvider) => {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
};

export const sendSecureMessage = async (
  signer,
  to,
  content,
  messageData = {}
) => {
  try {
    const contract = getContract(signer);

    const tx = await contract.sendSecureMessage(
      to,
      content,
      messageData.contentType || "text",
      messageData.contentHash || "",
      messageData.securityStatus || "clean"
    );

    await tx.wait();
    return tx;
  } catch (error) {
    console.error("Error sending secure message:", error);
    throw error;
  }
};

export const getUserTrustScore = async (provider, userAddress) => {
  try {
    const contract = getContract(provider);
    const score = await contract.getUserTrustScore(userAddress);
    return score.toNumber();
  } catch (error) {
    console.error("Error getting trust score:", error);
    return 100; // Default score
  }
};

export const getContractAddress = () => {
  return CONTRACT_ADDRESS;
};

export const getContractABI = () => {
  return CONTRACT_ABI;
};

// Helper functions for contract interactions
export const createUser = async (signer, name, avatar) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.registerUser(name, avatar);
    await tx.wait();
    return tx;
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
};

export const sendMessage = async (signer, to, content) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.sendMessage(to, content);
    await tx.wait();
    return tx;
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

export const addFriend = async (signer, friendAddress) => {
  try {
    const contract = getContract(signer);
    const tx = await contract.addFriend(friendAddress);
    await tx.wait();
    return tx;
  } catch (error) {
    console.error("Error adding friend:", error);
    throw error;
  }
};

export const getUserData = async (provider, userAddress) => {
  try {
    const contract = getContract(provider);
    const userData = await contract.getUser(userAddress);
    return userData;
  } catch (error) {
    console.error("Error getting user data:", error);
    throw error;
  }
};

export const getChatMessages = async (
  provider,
  userAddress,
  otherUserAddress
) => {
  try {
    const contract = getContract(provider);
    const messages = await contract.getChatMessages(otherUserAddress);
    return messages;
  } catch (error) {
    console.error("Error getting chat messages:", error);
    throw error;
  }
};

export const getFriends = async (provider, userAddress) => {
  try {
    const contract = getContract(provider);
    const friends = await contract.getFriends(userAddress);
    return friends;
  } catch (error) {
    console.error("Error getting friends:", error);
    throw error;
  }
};

export const getAllUsers = async (provider) => {
  try {
    const contract = getContract(provider);
    const users = await contract.getAllUsers();
    return users;
  } catch (error) {
    console.error("Error getting all users:", error);
    throw error;
  }
};
