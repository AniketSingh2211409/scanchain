const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

describe("ChatApp", function () {
  // Fixture for deploying the contract
  async function deployChatAppFixture() {
    const [owner, addr1, addr2, addr3] = await ethers.getSigners();
    const ChatApp = await ethers.getContractFactory("ChatApp");
    const chatApp = await ChatApp.deploy();

    return { chatApp, owner, addr1, addr2, addr3 };
  }

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      const { chatApp } = await loadFixture(deployChatAppFixture);
      expect(chatApp.address).to.not.be.undefined;
    });

    it("Should have empty users array initially", async function () {
      const { chatApp } = await loadFixture(deployChatAppFixture);
      const users = await chatApp.getAllUsers();
      expect(users.length).to.equal(0);
    });
  });

  describe("User Registration", function () {
    it("Should register a new user with valid data", async function () {
      const { chatApp, addr1 } = await loadFixture(deployChatAppFixture);

      await expect(
        chatApp.connect(addr1).registerUser("Alice", "https://avatar.com/alice")
      )
        .to.emit(chatApp, "UserRegistered")
        .withArgs(addr1.address, "Alice");

      const user = await chatApp.getUser(addr1.address);
      expect(user.name).to.equal("Alice");
      expect(user.avatar).to.equal("https://avatar.com/alice");
      expect(user.userAddress).to.equal(addr1.address);
      expect(user.exists).to.be.true;
    });

    it("Should register user with empty avatar", async function () {
      const { chatApp, addr1 } = await loadFixture(deployChatAppFixture);

      await chatApp.connect(addr1).registerUser("Alice", "");
      const user = await chatApp.getUser(addr1.address);
      expect(user.avatar).to.equal("");
    });

    it("Should not allow duplicate registration", async function () {
      const { chatApp, addr1 } = await loadFixture(deployChatAppFixture);

      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await expect(
        chatApp.connect(addr1).registerUser("Alice2", "avatar2")
      ).to.be.revertedWith("User already registered");
    });

    it("Should not allow empty name", async function () {
      const { chatApp, addr1 } = await loadFixture(deployChatAppFixture);

      await expect(
        chatApp.connect(addr1).registerUser("", "avatar1")
      ).to.be.revertedWith("Name cannot be empty");
    });

    it("Should add user to allUsers array", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);

      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      const users = await chatApp.getAllUsers();
      expect(users.length).to.equal(2);
      expect(users).to.include(addr1.address);
      expect(users).to.include(addr2.address);
    });
  });

  describe("Messaging", function () {
    beforeEach(async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");
    });

    it("Should send a message successfully", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await expect(
        chatApp.connect(addr1).sendMessage(addr2.address, "Hello Bob!")
      )
        .to.emit(chatApp, "MessageSent")
        .withArgs(
          addr1.address,
          addr2.address,
          "Hello Bob!",
          await getBlockTimestamp()
        );

      const messages = await chatApp
        .connect(addr1)
        .getChatMessages(addr2.address);
      expect(messages.length).to.equal(1);
      expect(messages[0].content).to.equal("Hello Bob!");
      expect(messages[0].sender).to.equal(addr1.address);
      expect(messages[0].receiver).to.equal(addr2.address);
      expect(messages[0].isRead).to.be.false;
    });

    it("Should create bidirectional chat", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await chatApp.connect(addr1).sendMessage(addr2.address, "Hello Bob!");
      await chatApp.connect(addr2).sendMessage(addr1.address, "Hi Alice!");

      const messagesFromAddr1 = await chatApp
        .connect(addr1)
        .getChatMessages(addr2.address);
      const messagesFromAddr2 = await chatApp
        .connect(addr2)
        .getChatMessages(addr1.address);

      expect(messagesFromAddr1.length).to.equal(2);
      expect(messagesFromAddr2.length).to.equal(2);
      expect(messagesFromAddr1[0].content).to.equal("Hello Bob!");
      expect(messagesFromAddr1[1].content).to.equal("Hi Alice!");
    });

    it("Should not send message to unregistered user", async function () {
      const { chatApp, addr1, addr3 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");

      await expect(
        chatApp.connect(addr1).sendMessage(addr3.address, "Hello!")
      ).to.be.revertedWith("Recipient not registered");
    });

    it("Should not send empty message", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await expect(
        chatApp.connect(addr1).sendMessage(addr2.address, "")
      ).to.be.revertedWith("Message cannot be empty");
    });

    it("Should not allow unregistered user to send message", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await expect(
        chatApp.connect(addr1).sendMessage(addr2.address, "Hello!")
      ).to.be.revertedWith("User not registered");
    });

    it("Should mark messages as read", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await chatApp.connect(addr1).sendMessage(addr2.address, "Hello!");
      await chatApp.connect(addr2).markMessagesAsRead(addr1.address);

      const messages = await chatApp
        .connect(addr2)
        .getChatMessages(addr1.address);
      expect(messages[0].isRead).to.be.true;
    });
  });

  describe("Friends Management", function () {
    beforeEach(async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");
    });

    it("Should add a friend successfully", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await expect(chatApp.connect(addr1).addFriend(addr2.address))
        .to.emit(chatApp, "FriendAdded")
        .withArgs(addr1.address, addr2.address);

      const friendsOfAddr1 = await chatApp.getFriends(addr1.address);
      const friendsOfAddr2 = await chatApp.getFriends(addr2.address);

      expect(friendsOfAddr1.length).to.equal(1);
      expect(friendsOfAddr1[0]).to.equal(addr2.address);
      expect(friendsOfAddr2.length).to.equal(1);
      expect(friendsOfAddr2[0]).to.equal(addr1.address);
    });

    it("Should not add unregistered user as friend", async function () {
      const { chatApp, addr1, addr3 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");

      await expect(
        chatApp.connect(addr1).addFriend(addr3.address)
      ).to.be.revertedWith("Friend not registered");
    });

    it("Should not add yourself as friend", async function () {
      const { chatApp, addr1 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");

      await expect(
        chatApp.connect(addr1).addFriend(addr1.address)
      ).to.be.revertedWith("Cannot add yourself as friend");
    });

    it("Should not allow unregistered user to add friend", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await expect(
        chatApp.connect(addr1).addFriend(addr2.address)
      ).to.be.revertedWith("User not registered");
    });
  });

  describe("Chat Management", function () {
    it("Should create and update chat metadata", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      await chatApp.connect(addr1).sendMessage(addr2.address, "First message");
      await chatApp.connect(addr1).sendMessage(addr2.address, "Second message");

      const messages = await chatApp
        .connect(addr1)
        .getChatMessages(addr2.address);
      expect(messages.length).to.equal(2);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple users correctly", async function () {
      const { chatApp, addr1, addr2, addr3 } = await loadFixture(
        deployChatAppFixture
      );

      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");
      await chatApp.connect(addr3).registerUser("Charlie", "avatar3");

      await chatApp.connect(addr1).addFriend(addr2.address);
      await chatApp.connect(addr1).addFriend(addr3.address);
      await chatApp.connect(addr2).addFriend(addr3.address);

      const friendsOfAddr1 = await chatApp.getFriends(addr1.address);
      expect(friendsOfAddr1.length).to.equal(2);
    });

    it("Should handle long messages", async function () {
      const { chatApp, addr1, addr2 } = await loadFixture(deployChatAppFixture);
      await chatApp.connect(addr1).registerUser("Alice", "avatar1");
      await chatApp.connect(addr2).registerUser("Bob", "avatar2");

      const longMessage = "A".repeat(1000);
      await chatApp.connect(addr1).sendMessage(addr2.address, longMessage);

      const messages = await chatApp
        .connect(addr1)
        .getChatMessages(addr2.address);
      expect(messages[0].content).to.equal(longMessage);
    });
  });

  // Helper function to get block timestamp
  async function getBlockTimestamp() {
    const block = await ethers.provider.getBlock("latest");
    return block.timestamp;
  }
});
