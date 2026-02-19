
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Web3ContextType {
  isConnected: boolean;
  address: string | null;
  ensName: string | null;
  balance: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  isConnecting: boolean;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const Web3Provider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [ensName, setEnsName] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  // Load state from local storage on mount
  useEffect(() => {
    const savedAddr = localStorage.getItem('pharmaguard_wallet_address');
    if (savedAddr) {
      setAddress(savedAddr);
      setIsConnected(true);
      setEnsName('dr-genomics.eth');
      setBalance('14.2 ETH');
    }
  }, []);

  const connect = async () => {
    setIsConnecting(true);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate mock credentials
    const chars = '0123456789ABCDEF';
    let addr = '0x';
    for (let i = 0; i < 40; i++) addr += chars[Math.floor(Math.random() * 16)];
    
    setAddress(addr);
    setEnsName('dr-genomics.eth');
    setBalance('14.2 ETH');
    setIsConnected(true);
    setIsConnecting(false);
    
    localStorage.setItem('pharmaguard_wallet_address', addr);
  };

  const disconnect = () => {
    setAddress(null);
    setEnsName(null);
    setBalance(null);
    setIsConnected(false);
    localStorage.removeItem('pharmaguard_wallet_address');
  };

  return (
    <Web3Context.Provider value={{ isConnected, address, ensName, balance, connect, disconnect, isConnecting }}>
      {children}
    </Web3Context.Provider>
  );
};

// Custom Hook mimicking Wagmi's useAccount
export const useAccount = () => {
  const context = useContext(Web3Context);
  if (!context) throw new Error("useAccount must be used within a Web3Provider");
  return context;
};
