import React from 'react';
import { motion } from 'framer-motion';
import { Node, Block } from '../types';
import { Crown, User } from 'lucide-react';

interface ChainViewProps {
  nodes: Node[];
  commonPrefix: number;
  confirmationDepth: number; // Keep for future use but mark as optional if not used
  onBlockClick: (block: Block) => void;
}

export const ChainView: React.FC<ChainViewProps> = ({ 
  nodes, 
  commonPrefix, 
  confirmationDepth, // This is now available if needed
  onBlockClick 
}) => {
  const getBlockColor = (nodeId: string, nodes: Node[]) => {
    const nodeIndex = nodes.findIndex(n => n.id === nodeId);
    const colors = [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
      '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
    ];
    return colors[nodeIndex % colors.length];
  };

  const isBlockOrphaned = (block: Block, node: Node) => {
    return node.head && block.height <= node.head.height && block.id !== node.chain.find(b => b.height === block.height)?.id;
  };

  return (
    <div className="space-y-6">
      {nodes.map((node, nodeIndex) => (
        <motion.div
          key={node.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: nodeIndex * 0.1 }}
          className="bg-[#0b0c10] rounded-xl p-4 border border-[#1f2833]"
        >
          {/* Node Header */}
          <div className="flex items-center gap-3 mb-4">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: getBlockColor(node.id, nodes) }}
            >
              {nodeIndex + 1}
            </div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-[#66fcf1]">
                Node {nodeIndex + 1}
              </h3>
              {node.isRealUser && (
                <User size={16} className="text-green-400" />
              )}
              {node.isLeader && (
                <Crown size={16} className="text-yellow-400" />
              )}
              {node.isAdversary && (
                <span className="text-red-400 text-sm">⚡</span>
              )}
              {!node.isOnline && (
                <span className="text-gray-400 text-sm">🔴</span>
              )}
            </div>
            <div className="text-gray-400 text-sm ml-auto">
              Height: {node.chain.length - 1}
            </div>
          </div>

          {/* Blockchain */}
          <div className="flex gap-2 overflow-x-auto pb-4">
            {node.getChain().map((block: Block, blockIndex: number) => {
              const isCommon = blockIndex < commonPrefix;
              const isFinalized = (node.chain.length - block.height) >= confirmationDepth; // Now using confirmationDepth!
              const isOrphaned = isBlockOrphaned(block, node);
              const isHead = node.head?.id === block.id;

              return (
                <motion.div
                  key={block.id}
                  layout
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onBlockClick(block)}
                  className={`
                    relative min-w-[80px] h-20 rounded-lg p-2 cursor-pointer transition-all
                    flex flex-col justify-between border-2
                    ${isOrphaned 
                      ? 'bg-gray-800 border-gray-600 opacity-50' 
                      : isCommon
                      ? 'bg-green-900/20 border-green-500'
                      : 'bg-blue-900/20 border-blue-500'
                    }
                    ${isFinalized && !isOrphaned ? 'border-[#66fcf1] shadow-lg shadow-[#66fcf1]/20' : ''}
                    ${isHead ? 'ring-2 ring-white ring-opacity-50' : ''}
                  `}
                >
                  {/* Block header */}
                  <div className="flex justify-between items-start">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getBlockColor(block.leaderId, nodes) }}
                    />
                    <span className="text-xs font-mono text-gray-300">
                      #{block.height}
                    </span>
                  </div>

                  {/* Block content */}
                  <div className="text-center">
                    <div className="text-[10px] font-mono text-gray-400 truncate">
                      {block.hash.slice(0, 6)}...
                    </div>
                  </div>

                  {/* Indicators */}
                  <div className="flex justify-between items-center">
                    {isCommon && (
                      <div className="w-2 h-2 bg-green-400 rounded-full" title="Common Prefix" />
                    )}
                    {isFinalized && !isOrphaned && (
                      <div className="w-2 h-2 bg-[#66fcf1] rounded-full" title="Finalized" />
                    )}
                    {isOrphaned && (
                      <div className="w-2 h-2 bg-gray-400 rounded-full" title="Orphaned" />
                    )}
                  </div>

                  {/* Leader badge */}
                  {block.leaderId === node.id && (
                    <div className="absolute -top-1 -right-1">
                      <Crown size={12} className="text-yellow-400" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      ))}
    </div>
  );
};