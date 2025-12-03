import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, TrendingUp, GitBranch } from 'lucide-react'; // Replaced Fork with GitBranch
import { RoundHistory, Node } from '../types';

interface MetricsPanelProps {
  roundHistory: RoundHistory[];
  nodes: Node[];
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({ roundHistory, nodes }) => {
  // Simple chart data calculations
  const chainGrowthData = roundHistory.map(round => round.chainHeight);
  const forkRateData = roundHistory.map(round => round.forks);
  const blocksCreatedData = roundHistory.map(round => round.blocksCreated);

  const currentHeight = chainGrowthData[chainGrowthData.length - 1] || 0;
  // Show current active forks from latest round, not cumulative total
  const currentActiveForks = roundHistory.length > 0 ? roundHistory[roundHistory.length - 1].forks : 0;
  

  const SimpleBarChart: React.FC<{ data: number[]; title: string; color: string }> = ({ 
    data, 
    title, 
    color 
  }) => {
    if (data.length === 0) {
      return (
        <div className="text-gray-400 text-sm text-center py-4">
          No data yet
        </div>
      );
    }

    const maxValue = Math.max(...data, 1);
    const limitedData = data.slice(-10); // Show last 10 rounds

    return (
      <div className="mb-4">
        <div className="text-sm font-semibold text-gray-300 mb-2">{title}</div>
        <div className="flex items-end gap-1 h-16">
          {limitedData.map((value, index) => (
            <motion.div
              key={index}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: index * 0.1 }}
              className="flex-1 flex flex-col items-center"
            >
              <div
                className="w-full rounded-t-sm"
                style={{
                  height: `${(value / maxValue) * 100}%`,
                  backgroundColor: color,
                  minHeight: '2px'
                }}
              />
              <div className="text-[10px] text-gray-400 mt-1">
                {data.length - limitedData.length + index + 1}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#0b0c10] rounded-lg p-3 text-center border border-[#1f2833]"
        >
          <TrendingUp size={20} className="mx-auto text-green-400 mb-1" />
          <div className="text-2xl font-bold text-white">{currentHeight}</div>
          <div className="text-xs text-gray-400">Chain Height</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-[#0b0c10] rounded-lg p-3 text-center border border-[#1f2833]"
        >
          <GitBranch size={20} className="mx-auto text-yellow-400 mb-1" />
          <div className="text-2xl font-bold text-white">{currentActiveForks}</div>
          <div className="text-xs text-gray-400">Active Forks</div>
        </motion.div>
      </div>

      {/* Charts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-[#0b0c10] rounded-lg p-4 border border-[#1f2833]"
      >
        <h3 className="font-semibold text-[#66fcf1] mb-3 flex items-center gap-2">
          <BarChart size={16} />
          Performance Metrics
        </h3>

        <SimpleBarChart 
          data={chainGrowthData}
          title="Chain Height Growth"
          color="#10b981"
        />

        <SimpleBarChart 
          data={forkRateData}
          title="Forks per Round"
          color="#f59e0b"
        />

        <SimpleBarChart 
          data={blocksCreatedData}
          title="Blocks Created"
          color="#3b82f6"
        />
      </motion.div>

      {/* Node Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-[#0b0c10] rounded-lg p-4 border border-[#1f2833]"
      >
        <h3 className="font-semibold text-[#66fcf1] mb-3">Node Statistics</h3>
        <div className="space-y-2 text-sm">
          {nodes.map((node, index) => (
            <div key={node.id} className="flex justify-between items-center">
              <span className="text-gray-400">
                Node {index + 1}
                {node.isRealUser && (
                  <span className="text-green-400 ml-1">(You)</span>
                )}
                {node.isAdversary && (
                  <span className="text-red-400 ml-1">(Adversary)</span>
                )}
                {!node.isOnline && (
                  <span className="text-gray-400 ml-1">(Offline)</span>
                )}
              </span>
              <span className="text-white font-mono">
                {node.chain.length} blocks (height: {node.chain.length - 1})
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};