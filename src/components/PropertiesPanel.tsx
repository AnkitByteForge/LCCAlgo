import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Clock, Shield, Link2, TrendingUp } from 'lucide-react';
import { SimulationState, NetworkConfig } from '../types';

interface PropertiesPanelProps {
  simulationState: SimulationState | null;
  config: NetworkConfig;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ 
  simulationState, 
  config 
}) => {
  if (!simulationState) {
    return (
      <div className="rounded-2xl bg-[#1f2833] p-4 shadow-lg">
        <h2 className="text-xl font-semibold text-[#66fcf1] mb-4">
          Consensus Properties
        </h2>
        <div className="text-gray-400 text-center py-8">
          Start simulation to see properties
        </div>
      </div>
    );
  }

  const { commonPrefix, finalizedBlocks, totalBlocks, forkRate, currentRound, nodes } = simulationState;

  // Property checks
  const commonPrefixSatisfied = commonPrefix >= 1; // At least genesis block in common
  const finalitySatisfied = finalizedBlocks > 0 && currentRound > config.confirmationDepth;
  const livenessSatisfied = currentRound > 0 && nodes.some(n => n.chain.length > 1);

  // Calculate metrics
  const finalizedPercentage = totalBlocks > 0 ? (finalizedBlocks / totalBlocks * 100).toFixed(1) : '0';
  const averageChainLength = nodes.reduce((sum, node) => sum + node.chain.length, 0) / nodes.length;

  return (
    <div className="rounded-2xl bg-[#1f2833] p-4 shadow-lg">
      <h2 className="text-xl font-semibold text-[#66fcf1] mb-4">
        Consensus Properties
      </h2>

      {/* Property Indicators */}
      <div className="space-y-4 mb-6">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between p-3 rounded-lg bg-[#0b0c10] border border-[#1f2833]"
        >
          <div className="flex items-center gap-3">
            <Link2 size={20} className="text-blue-400" />
            <div>
              <div className="font-semibold text-white">Common Prefix</div>
              <div className="text-gray-400 text-sm">Blocks common to all chains</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-300">{commonPrefix}</span>
            {commonPrefixSatisfied ? (
              <Check size={20} className="text-green-400" />
            ) : (
              <X size={20} className="text-red-400" />
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-between p-3 rounded-lg bg-[#0b0c10] border border-[#1f2833]"
        >
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-purple-400" />
            <div>
              <div className="font-semibold text-white">Finality</div>
              <div className="text-gray-400 text-sm">k-deep confirmation</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-300">{finalizedBlocks}</span>
            {finalitySatisfied ? (
              <Check size={20} className="text-green-400" />
            ) : (
              <X size={20} className="text-red-400" />
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between p-3 rounded-lg bg-[#0b0c10] border border-[#1f2833]"
        >
          <div className="flex items-center gap-3">
            <TrendingUp size={20} className="text-green-400" />
            <div>
              <div className="font-semibold text-white">Liveness</div>
              <div className="text-gray-400 text-sm">Chain growth continues</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-300">{averageChainLength.toFixed(1)}</span>
            {livenessSatisfied ? (
              <Check size={20} className="text-green-400" />
            ) : (
              <X size={20} className="text-red-400" />
            )}
          </div>
        </motion.div>
      </div>

      {/* Current Round Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-[#0b0c10] rounded-lg p-4 border border-[#1f2833]"
      >
        <h3 className="font-semibold text-[#66fcf1] mb-3 flex items-center gap-2">
          <Clock size={16} />
          Current Round
        </h3>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Round Number:</span>
            <span className="text-white font-mono">{currentRound}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Total Blocks:</span>
            <span className="text-white font-mono">{totalBlocks}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Finalized:</span>
            <span className="text-white font-mono">{finalizedPercentage}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Fork Rate:</span>
            <span className="text-white font-mono">{(forkRate * 100).toFixed(1)}%</span>
          </div>
          {simulationState.currentLeader && (
            <div className="flex justify-between">
              <span className="text-gray-400">Current Leader:</span>
              <span className="text-yellow-400 font-mono">
                Node {simulationState.currentLeader.split('-')[1]}
              </span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};