import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ethers } from "ethers";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import Friends from "./pages/Friends";
import Navbar from "./components/Navbar";
import { getContract } from "./utils/contract";
import "./styles/globals.css";

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);
      setError("");

      if (!window.ethereum) {
        throw new Error("MetaMask is not installed");
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const network = await provider.getNetwork();

      // Check if we're on Sepolia (chainId: 11155111)
      if (network.chainId !== 11155111) {
        setError("Please switch to Sepolia testnet");
        return;
      }

      const accounts = await provider.listAccounts();
      if (accounts.length === 0) {
        setError("Please connect your MetaMask wallet");
        return;
      }

      const signer = provider.getSigner();
      const address = await signer.getAddress();
      const contractInstance = getContract(signer);

      setProvider(provider);
      setSigner(signer);
      setContract(contractInstance);
      setAccount(address);

      // Check if user is registered
      try {
        const userData = await contractInstance.getUser(address);
        console.log("User data:", userData);

        if (userData.exists) {
          setUser(userData);
        }
      } catch (error) {
        console.log("User not registered yet or error fetching user:", error);
      }
    } catch (error) {
      console.error("Error initializing app:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const connectWallet = async () => {
    try {
      setError("");

      if (!window.ethereum) {
        throw new Error("MetaMask is not installed");
      }

      // Request account access
      await window.ethereum.request({ method: "eth_requestAccounts" });

      // Check network and switch if needed
      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      if (chainId !== "0xaa36a7") {
        // Sepolia chainId in hex
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0xaa36a7" }],
          });
        } catch (switchError) {
          // If network doesn't exist, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: "0xaa36a7",
                  chainName: "Sepolia Test Network",
                  nativeCurrency: {
                    name: "SepoliaETH",
                    symbol: "ETH",
                    decimals: 18,
                  },
                  rpcUrls: ["https://sepolia.infura.io/v3/"],
                  blockExplorerUrls: ["https://sepolia.etherscan.io/"],
                },
              ],
            });
          }
        }
      }

      await initializeApp();
    } catch (error) {
      console.error("Error connecting wallet:", error);
      setError(error.message);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading ScanChain...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h2>⚠️ Error</h2>
          <p>{error}</p>
          <button onClick={connectWallet} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Navbar account={account} user={user} connectWallet={connectWallet} />
        <Routes>
          <Route
            path="/"
            element={
              <Home
                account={account}
                contract={contract}
                user={user}
                setUser={setUser}
                connectWallet={connectWallet}
              />
            }
          />
          <Route
            path="/chat"
            element={<Chat account={account} contract={contract} user={user} />}
          />
          <Route
            path="/profile"
            element={
              <Profile
                account={account}
                contract={contract}
                user={user}
                setUser={setUser}
              />
            }
          />
          <Route
            path="/friends"
            element={
              <Friends account={account} contract={contract} user={user} />
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
