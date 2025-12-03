import React from 'react';
import { motion } from 'framer-motion';
import { Node, Block } from '../types';
import { Crown, User, Shield, Link } from 'lucide-react';

interface ChainViewProps {
  nodes: Node[];
  commonPrefix: number;
  confirmationDepth: number;
  onBlockClick: (block: Block) => void;
}

export const ChainView: React.FC<ChainViewProps> = ({ 
  nodes, 
  commonPrefix, 
  confirmationDepth,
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

  const isBlockOrphaned = (block: Block): boolean => {
    return !!block.isOrphaned;
  };

  const getBlockStatus = (block: Block, node: Node) => {
    const isCommon = block.height < commonPrefix;
    const isFinalized = block.isFinalized || (node.chain.length - block.height) >= confirmationDepth;
    const isOrphaned = isBlockOrphaned(block);
    const isHead = node.head?.id === block.id;
    
    return { isCommon, isFinalized, isOrphaned, isHead };
  };

  return (
    <div className="space-y-6">
      {/* Common Prefix Indicator */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-green-900/30 to-transparent p-3 rounded-lg border border-green-500"
      >
        <div className="flex items-center gap-3">
          <Link className="text-green-400" size={20} />
          <div className="flex-1">
            <div className="font-semibold text-green-300">
              Common Prefix: {commonPrefix} blocks
            </div>
            <div className="text-sm text-gray-400">
              Blocks {commonPrefix > 0 ? `0-${commonPrefix-1}` : '0'} are agreed by all {nodes.length} nodes
            </div>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(commonPrefix, 8) }).map((_, i) => (
              <div 
                key={i} 
                className="w-6 h-6 bg-green-500 rounded flex items-center justify-center text-xs font-bold"
              >
                {i}
              </div>
            ))}
            {commonPrefix > 8 && (
              <div className="text-gray-400 text-sm">+{commonPrefix - 8}</div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Node Chains */}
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

          {/* Blockchain Visualization */}
          <div className="flex gap-2 overflow-x-auto pb-4">
            {node.getChain().map((block: Block) => {
              const { isCommon, isFinalized, isOrphaned, isHead } = getBlockStatus(block, node);
              const blockColor = getBlockColor(block.leaderId, nodes);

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
                    relative min-w-[90px] h-24 rounded-lg p-2 cursor-pointer transition-all
                    flex flex-col justify-between border-2
                    ${isOrphaned 
                      ? 'bg-gray-800 border-gray-600 opacity-60' 
                      : isCommon
                      ? 'bg-gradient-to-br from-green-900/40 to-green-900/10 border-green-500'
                      : `bg-[${blockColor}]/10 border-[${blockColor}]`
                    }
                    ${isFinalized ? 'border-[#66fcf1] shadow-lg shadow-[#66fcf1]/30' : ''}
                    ${isHead ? 'ring-2 ring-white ring-opacity-70' : ''}
                  `}
                  style={{ borderColor: isCommon ? '#10b981' : blockColor }}
                >
                  {/* Block header */}
                  <div className="flex justify-between items-start">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: blockColor }}
                    />
                    <span className="text-xs font-mono text-gray-300">
                      #{block.height}
                    </span>
                  </div>

                  {/* Block content */}
                  <div className="text-center">
                    <div className="text-[10px] font-mono text-gray-400 truncate mb-1">
                      {block.hash.slice(0, 6)}...
                    </div>
                    <div className="text-xs text-gray-300">
                      R{block.round}
                    </div>
                  </div>

                  {/* Status indicators */}
                  <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                      {isCommon && (
                        <div className="w-2 h-2 bg-green-400 rounded-full" title="Common Prefix">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-ping absolute" />
                        </div>
                      )}
                      {isFinalized && !isOrphaned && (
                        <div title="Finalized">
                          <Shield size={12} className="text-[#66fcf1]" />
                        </div>
                      )}
                      {isOrphaned && (
                        <div className="w-2 h-2 bg-gray-400 rounded-full" title="Orphaned" />
                      )}
                    </div>
                    
                    {/* Fork indicator */}
                    {!isCommon && !isOrphaned && block.height >= commonPrefix && (
                      <div className="text-xs text-yellow-400">⚡</div>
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

          {/* Chain Stats */}
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <div>
              Blocks: {node.chain.filter(b => !b.isOrphaned).length}
              {node.chain.filter(b => b.isOrphaned).length > 0 && (
                <span className="text-gray-500 ml-1">
                  (+{node.chain.filter(b => b.isOrphaned).length} orphaned)
                </span>
              )}
            </div>
            <div>
              Finalized: {node.chain.filter(b => b.isFinalized).length}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};