import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const WalletContext = createContext();

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};

export const WalletProvider = ({ children }) => {
  const [address, setAddress] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    // Check if already connected
    const savedAddress = localStorage.getItem('wallet_address');
    if (savedAddress && window.ethereum) {
      connectWallet(savedAddress);
    }
  }, []);

  const connectWallet = async (savedAddr = null) => {
    if (isConnecting) return;
    
    try {
      setIsConnecting(true);
      
      // Check if MetaMask is installed
      if (!window.ethereum) {
        toast.error('Please install MetaMask to continue');
        return;
      }

      let walletAddress = savedAddr;
      
      if (!savedAddr) {
        // Request account access
        const accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
        walletAddress = accounts[0];
      }

      // Connect to backend
      const response = await axios.post(`${API}/wallet/connect`, {
        address: walletAddress
      });

      setAddress(walletAddress);
      setProfile(response.data);
      setIsConnected(true);
      localStorage.setItem('wallet_address', walletAddress);
      
      if (!savedAddr) {
        toast.success('Wallet connected successfully');
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      if (!savedAddr) {
        toast.error('Failed to connect wallet');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAddress(null);
    setProfile(null);
    setIsConnected(false);
    localStorage.removeItem('wallet_address');
    toast.info('Wallet disconnected');
  };

  const analyzeTransaction = async (txData) => {
    try {
      const response = await axios.post(`${API}/transaction/analyze`, txData);
      return response.data;
    } catch (error) {
      console.error('Error analyzing transaction:', error);
      throw error;
    }
  };

  const value = {
    address,
    isConnected,
    isConnecting,
    profile,
    connectWallet,
    disconnectWallet,
    analyzeTransaction
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};