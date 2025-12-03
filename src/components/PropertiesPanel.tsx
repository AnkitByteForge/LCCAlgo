import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Clock, Shield, Link2, TrendingUp, GitBranch } from 'lucide-react';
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

  const { 
    commonPrefix, 
    finalizedBlocks, 
    totalBlocks, 
    forkRate, 
    currentRound, 
    nodes,
    activeForks
  } = simulationState;

  // Property checks
  const commonPrefixSatisfied = commonPrefix >= Math.max(1, currentRound * 0.3); // Should grow with rounds
  const finalitySatisfied = finalizedBlocks > 0 && currentRound > config.confirmationDepth;
  const livenessSatisfied = currentRound > 2 && nodes.some(n => n.chain.length > currentRound * 0.5);

  // Calculate metrics
  const finalizedPercentage = totalBlocks > 0 ? (finalizedBlocks / totalBlocks * 100).toFixed(1) : '0';
  const averageChainLength = nodes.reduce((sum, node) => sum + node.chain.filter(b => !b.isOrphaned).length, 0) / nodes.length;
  
  // Calculate chain growth rate (liveness metric)
  const chainGrowthRate = simulationState.roundHistory.length > 1 
    ? (simulationState.roundHistory[simulationState.roundHistory.length - 1].chainHeight - 
       simulationState.roundHistory[0].chainHeight) / simulationState.roundHistory.length
    : 0;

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
            <div className="relative">
              <Link2 size={20} className="text-blue-400" />
              {commonPrefix > 1 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full"
                />
              )}
            </div>
            <div>
              <div className="font-semibold text-white">Common Prefix</div>
              <div className="text-gray-400 text-sm">
                {commonPrefix} blocks agreed by all nodes
              </div>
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
            <div className="relative">
              <Shield size={20} className="text-purple-400" />
              {finalizedBlocks > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-3 h-3 bg-[#66fcf1] rounded-full"
                />
              )}
            </div>
            <div>
              <div className="font-semibold text-white">Finality (k={config.confirmationDepth})</div>
              <div className="text-gray-400 text-sm">
                {finalizedBlocks} blocks finalized
              </div>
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
              <div className="text-gray-400 text-sm">
                Chain growth: {chainGrowthRate.toFixed(2)} blocks/round
              </div>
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

      {/* Fork Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-[#0b0c10] rounded-lg p-4 border border-[#1f2833] mb-4"
      >
        <h3 className="font-semibold text-[#66fcf1] mb-3 flex items-center gap-2">
          <GitBranch size={16} />
          Fork Information
        </h3>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Active Forks:</span>
            <span className={`font-mono ${activeForks > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
              {activeForks}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Fork Rate:</span>
            <span className="font-mono text-white">
              {(forkRate * 100).toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Fork Probability:</span>
            <span className="font-mono text-white">
              {((config.forkProbability || 0.1) * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </motion.div>

      {/* Current Round Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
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
            <span className="text-gray-400">Common Prefix Ratio:</span>
            <span className="text-white font-mono">
              {totalBlocks > 0 ? ((commonPrefix / totalBlocks) * 100).toFixed(1) : 0}%
            </span>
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