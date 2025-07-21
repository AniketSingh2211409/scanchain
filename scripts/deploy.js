const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying to Sepolia testnet...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("👤 Deploying with account:", deployer.address);

  const balance = await deployer.getBalance();
  console.log(
    "💰 Account balance:",
    hre.ethers.utils.formatEther(balance),
    "ETH"
  );

  if (balance.lt(hre.ethers.utils.parseEther("0.01"))) {
    console.log(
      "⚠️  Low balance! Get more Sepolia ETH from: https://sepoliafaucet.com/"
    );
  }

  const ChatApp = await hre.ethers.getContractFactory("ChatApp");
  console.log("📦 Deploying ChatApp...");

  const chatApp = await ChatApp.deploy();
  await chatApp.deployed();

  console.log("✅ ChatApp deployed to:", chatApp.address);
  console.log(
    "🔗 View on Sepolia Etherscan:",
    `https://sepolia.etherscan.io/address/${chatApp.address}`
  );

  // Update your .env file with this address
  console.log("\n📝 Update your .env file:");
  console.log(`REACT_APP_CONTRACT_ADDRESS=${chatApp.address}`);

  // Wait for confirmations before verification
  console.log("⏳ Waiting for block confirmations...");
  await chatApp.deployTransaction.wait(6);

  // Verify contract
  try {
    console.log("🔍 Verifying contract...");
    await hre.run("verify:verify", {
      address: chatApp.address,
      constructorArguments: [],
    });
    console.log("✅ Contract verified!");
  } catch (error) {
    console.log("❌ Verification failed:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
