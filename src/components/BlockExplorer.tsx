import React from 'react';
import { motion } from 'framer-motion';
import { X, Copy, Calendar, User, Hash, Layers } from 'lucide-react';
import { Block, Node } from '../types';

interface BlockExplorerProps {
  block: Block;
  nodes: Node[];
  onClose: () => void;
}

const BlockExplorer: React.FC<BlockExplorerProps> = ({ block, nodes, onClose }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getNodeDisplayName = (nodeId: string): string => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return 'Unknown Node';
    
    const nodeIndex = nodes.findIndex(n => n.id === nodeId) + 1;
    return `Node ${nodeIndex}${node.isRealUser ? ' (You)' : ''}`;
  };

  const getNodeColor = (nodeId: string): string => {
    const nodeIndex = nodes.findIndex(n => n.id === nodeId);
    const colors = [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
      '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
    ];
    return colors[nodeIndex % colors.length];
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="bg-[#1f2833] rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#45a29e]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: getNodeColor(block.leaderId) }}
            >
              <Layers className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#66fcf1]">
                Block Explorer
              </h2>
              <p className="text-gray-400 text-sm">
                Height: {block.height} | Round: {block.round}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#0b0c10] rounded-lg transition"
          >
            <X size={24} className="text-gray-400" />
          </button>
        </div>

        {/* Block Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#66fcf1] border-b border-[#45a29e] pb-2">
              Basic Information
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 flex items-center gap-2">
                  <Hash size={16} />
                  Block Height:
                </span>
                <span className="text-white font-mono">{block.height}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400 flex items-center gap-2">
                  <Calendar size={16} />
                  Round:
                </span>
                <span className="text-white font-mono">{block.round}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400 flex items-center gap-2">
                  <User size={16} />
                  Leader:
                </span>
                <span 
                  className="text-white font-mono px-2 py-1 rounded text-sm"
                  style={{ backgroundColor: getNodeColor(block.leaderId) + '40' }}
                >
                  {getNodeDisplayName(block.leaderId)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400 flex items-center gap-2">
                  <Calendar size={16} />
                  Timestamp:
                </span>
                <span className="text-white font-mono text-sm">
                  {formatTimestamp(block.timestamp)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-400">Finalized:</span>
                <span className={`font-semibold ${block.isFinalized ? 'text-green-400' : 'text-yellow-400'}`}>
                  {block.isFinalized ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>

          {/* Hashes */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#66fcf1] border-b border-[#45a29e] pb-2">
              Hashes & Links
            </h3>
            
            <div className="space-y-3">
              <div>
                <div className="text-gray-400 text-sm mb-1">Block Hash:</div>
                <div className="flex items-center gap-2 bg-[#0b0c10] p-2 rounded-lg">
                  <code className="text-white font-mono text-sm flex-1 truncate">
                    {block.hash}
                  </code>
                  <button
                    onClick={() => copyToClipboard(block.hash)}
                    className="p-1 hover:bg-[#1f2833] rounded transition"
                    title="Copy hash"
                  >
                    <Copy size={14} className="text-gray-400" />
                  </button>
                </div>
              </div>

              <div>
                <div className="text-gray-400 text-sm mb-1">Parent Hash:</div>
                <div className="flex items-center gap-2 bg-[#0b0c10] p-2 rounded-lg">
                  <code className="text-white font-mono text-sm flex-1 truncate">
                    {block.parentId || 'Genesis Block'}
                  </code>
                  {block.parentId && (
                    <button
                      onClick={() => copyToClipboard(block.parentId!)}
                      className="p-1 hover:bg-[#1f2833] rounded transition"
                      title="Copy parent hash"
                    >
                      <Copy size={14} className="text-gray-400" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-lg font-semibold text-[#66fcf1] border-b border-[#45a29e] pb-2">
              Transactions ({block.transactions.length})
            </h3>
            
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {block.transactions.length > 0 ? (
                block.transactions.map((tx, index) => (
                  <motion.div
                    key={tx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 bg-[#0b0c10] p-3 rounded-lg hover:bg-[#1a2029] transition"
                  >
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: getNodeColor(block.leaderId) }}
                    >
                      {index + 1}
                    </div>
                    <code className="text-white font-mono text-sm flex-1">
                      {tx}
                    </code>
                    <button
                      onClick={() => copyToClipboard(tx)}
                      className="p-1 hover:bg-[#1f2833] rounded transition"
                      title="Copy transaction ID"
                    >
                      <Copy size={14} className="text-gray-400" />
                    </button>
                  </motion.div>
                ))
              ) : (
                <div className="text-gray-400 text-center py-4 bg-[#0b0c10] rounded-lg">
                  No transactions in this block
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-[#45a29e] flex justify-between items-center">
          <div className="text-gray-400 text-sm">
            Block created by {getNodeDisplayName(block.leaderId)}
          </div>
          <button
            onClick={onClose}
            className="bg-[#45a29e] hover:bg-[#66fcf1] text-black font-semibold px-4 py-2 rounded-lg transition flex items-center gap-2"
          >
            <X size={16} />
            Close Explorer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BlockExplorer;