import { ethers } from "ethers";

export const getProvider = () => {
  if (typeof window !== "undefined" && window.ethereum) {
    return new ethers.providers.Web3Provider(window.ethereum);
  }
  return null;
};

export const getSigner = async () => {
  const provider = getProvider();
  if (!provider) {
    throw new Error("No Web3 provider found");
  }

  await provider.send("eth_requestAccounts", []);
  return provider.getSigner();
};

export const getAccount = async () => {
  try {
    const signer = await getSigner();
    return await signer.getAddress();
  } catch (error) {
    console.error("Error getting account:", error);
    return null;
  }
};

export const connectWallet = async () => {
  try {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed");
    }

    await window.ethereum.request({ method: "eth_requestAccounts" });
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const address = await signer.getAddress();
    const balance = await provider.getBalance(address);

    return {
      address,
      balance: ethers.utils.formatEther(balance),
      provider,
      signer,
    };
  } catch (error) {
    console.error("Error connecting wallet:", error);
    throw error;
  }
};

export const switchNetwork = async (chainId) => {
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    });
  } catch (error) {
    console.error("Error switching network:", error);
    throw error;
  }
};

export const addNetwork = async (networkConfig) => {
  try {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [networkConfig],
    });
  } catch (error) {
    console.error("Error adding network:", error);
    throw error;
  }
};

export const formatAddress = (address) => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatBalance = (balance) => {
  if (!balance) return "0";
  return parseFloat(balance).toFixed(4);
};

export const isValidAddress = (address) => {
  return ethers.utils.isAddress(address);
};

export const getNetworkName = (chainId) => {
  const networks = {
    1: "Ethereum Mainnet",
    3: "Ropsten",
    4: "Rinkeby",
    5: "Goerli",
    42: "Kovan",
    137: "Polygon",
    80001: "Mumbai",
    56: "BSC",
    97: "BSC Testnet",
  };
  return networks[chainId] || "Unknown Network";
};
