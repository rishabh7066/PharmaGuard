
import React, { useState } from 'react';
import { Wallet, ChevronDown, LogOut, Copy, ExternalLink, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount } from './Web3Provider';
import { MedicalAvatar } from './ProfileSettings';

const WalletConnect: React.FC = () => {
  const { isConnected, address, ensName, balance, connect, disconnect, isConnecting } = useAccount();
  const [showDropdown, setShowDropdown] = useState(false);

  // --- CONNECTED STATE (RainbowKit Style) ---
  if (isConnected && address) {
    return (
      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center bg-[#1a1b1f] border border-white/10 rounded-xl p-1 pr-3 hover:border-pink-500/50 transition-all shadow-lg group"
        >
          {/* Balance */}
          <div className="hidden md:block px-3 py-1 text-sm font-bold text-gray-300 border-r border-white/10 mr-3">
            {balance}
          </div>

          {/* Avatar & Identity */}
          <div className="flex items-center space-x-2">
            <MedicalAvatar name={address} className="w-8 h-8" size={32} />
            <div className="text-left">
              <div className="flex items-center">
                <span className="text-sm font-bold text-white leading-none">
                  {ensName || `${address.substring(0, 6)}...${address.substring(address.length - 4)}`}
                </span>
                <ChevronDown className={`w-3 h-3 ml-2 text-gray-500 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </div>
        </motion.button>

        {/* Dropdown Menu */}
        <AnimatePresence>
          {showDropdown && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 top-full mt-2 w-64 bg-[#1a1b1f] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
            >
              <div className="p-4 border-b border-white/5 bg-white/5">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Connected Wallet</p>
                <div className="flex items-center justify-between">
                  <span className="text-white font-mono text-xs">{address.substring(0, 14)}...</span>
                  <button className="text-gray-400 hover:text-white" onClick={() => navigator.clipboard.writeText(address)}>
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="p-2">
                 <button className="w-full flex items-center px-3 py-2 text-sm text-gray-300 hover:bg-white/5 rounded-lg transition-colors">
                    <ExternalLink className="w-4 h-4 mr-3 text-gray-500" />
                    View on Etherscan
                 </button>
                 <button 
                    onClick={() => { disconnect(); setShowDropdown(false); }}
                    className="w-full flex items-center px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                 >
                    <LogOut className="w-4 h-4 mr-3" />
                    Disconnect
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // --- DISCONNECTED STATE (Shiny Quantum Button) ---
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={connect}
      disabled={isConnecting}
      className="relative group px-6 py-2.5 bg-gradient-to-r from-purple-600 to-fuchsia-600 rounded-full font-bold text-white shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all overflow-hidden"
    >
      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
      <div className="flex items-center relative z-10">
        {isConnecting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            <Wallet className="w-4 h-4 mr-2" />
            Connect Wallet
          </>
        )}
      </div>
    </motion.button>
  );
};

export default WalletConnect;
