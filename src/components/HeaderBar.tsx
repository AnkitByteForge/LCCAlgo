import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, ExternalLink } from 'lucide-react';

interface HeaderBarProps {
  isConnected: boolean;
  account: string | null;
  onConnect: () => void;
  error: string | null;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ 
  isConnected, 
  account, 
  onConnect, 
  error 
}) => {
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-[#1f2833] border-b border-[#45a29e] p-4"
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gradient-to-r from-[#45a29e] to-[#66fcf1] rounded-lg flex items-center justify-center">
            <Wallet className="text-black" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#66fcf1]">
              Blockchain Consensus Visualizer
            </h1>
            <p className="text-gray-400 text-sm">
              Longest-Chain Consensus Algorithm Simulator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-red-400 text-sm bg-red-900/20 px-3 py-1 rounded-lg"
            >
              {error}
            </motion.div>
          )}
          
          {isConnected && account ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 bg-[#0b0c10] px-4 py-2 rounded-lg border border-[#45a29e]"
            >
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
              <span className="text-[#66fcf1] font-mono">
                {formatAddress(account)}
              </span>
              <ExternalLink size={16} className="text-gray-400" />
            </motion.div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onConnect}
              className="bg-gradient-to-r from-[#45a29e] to-[#66fcf1] text-black font-semibold px-6 py-2 rounded-lg flex items-center gap-2 transition shadow-lg hover:shadow-xl"
            >
              <Wallet size={20} />
              Connect MetaMask
            </motion.button>
          )}
        </div>
      </div>
    </motion.header>
  );
};