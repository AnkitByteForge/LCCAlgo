import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Code2, School } from 'lucide-react'; // Replaced University with School

export const Footer: React.FC = () => {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#1f2833] border-t border-[#45a29e] p-4"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <Code2 size={16} />
            <span>Built with React + TypeScript + Tailwind</span>
          </div>
          <div className="flex items-center gap-2">
            <Heart size={16} className="text-red-400" />
            <span>by Blockchain Enthusiast</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <School size={16} />
          <span>IIIT Sri City 2025 - Consensus Algorithms Lab</span>
        </div>
        
        <div className="text-xs text-gray-500">
          Longest-Chain Consensus Visualizer v1.0
        </div>
      </div>
    </motion.footer>
  );
};