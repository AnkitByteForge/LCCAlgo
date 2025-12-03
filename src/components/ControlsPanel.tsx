import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, StepForward, RotateCcw, Settings, Zap } from 'lucide-react';
import { NetworkConfig, ScenarioType } from '../types';

interface ControlsPanelProps {
  config: NetworkConfig;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onNextRound: () => void;
  onReset: () => void;
  onConfigUpdate: (config: Partial<NetworkConfig>) => void;
  onScenarioChange: (scenario: ScenarioType) => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  config,
  isRunning,
  onStart,
  onPause,
  onNextRound,
  onReset,
  onConfigUpdate,
  onScenarioChange
}) => {
  const scenarios: { id: ScenarioType; name: string; description: string }[] = [
    { id: 'normal', name: 'Normal Network', description: 'Stable network with minimal forks' },
    { id: 'high-latency', name: 'High Latency', description: 'Frequent forks due to delays' },
    { id: 'selfish-miner', name: 'Selfish Miner', description: 'Adversary withholding blocks' },
    { id: 'network-partition', name: 'Network Partition', description: 'Split network scenario' }
  ];

  return (
    <div className="space-y-4">
      {/* Simulation Controls */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-2xl bg-[#1f2833] p-4 shadow-lg"
      >
        <h3 className="text-lg font-semibold text-[#66fcf1] mb-4 flex items-center gap-2">
          <Zap size={20} />
          Simulation Controls
        </h3>
        
        <div className="grid grid-cols-2 gap-2">
          {!isRunning ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onStart}
              className="bg-green-600 hover:bg-green-500 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition"
            >
              <Play size={16} />
              Start
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onPause}
              className="bg-yellow-600 hover:bg-yellow-500 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition"
            >
              <Pause size={16} />
              Pause
            </motion.button>
          )}
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onNextRound}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition"
          >
            <StepForward size={16} />
            Next Round
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReset}
            className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition col-span-2"
          >
            <RotateCcw size={16} />
            Reset Simulation
          </motion.button>
        </div>
      </motion.div>

      {/* Parameters */}

      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl bg-[#1f2833] p-4 shadow-lg"
      >
        <h3 className="text-lg font-semibold text-[#66fcf1] mb-4 flex items-center gap-2">
          <Settings size={20} />
          Network Parameters
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm block mb-2">
              Node Count: {config.nodeCount}
            </label>
            <input
              type="range"
              min="3"
              max="15"
              value={config.nodeCount}
              onChange={(e) => onConfigUpdate({ nodeCount: parseInt(e.target.value) })}
              className="w-full accent-[#66fcf1]"
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-2">
              Confirmation Depth (k): {config.confirmationDepth}
            </label>
            <input
              type="range"
              min="1"
              max="6"
              value={config.confirmationDepth}
              onChange={(e) => onConfigUpdate({ confirmationDepth: parseInt(e.target.value) })}
              className="w-full accent-[#66fcf1]"
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-2">
              Message Loss: {(config.messageLossProbability * 100).toFixed(0)}%
            </label>
            <input
              type="range"
              min="0"
              max="50"
              value={config.messageLossProbability * 100}
              onChange={(e) => onConfigUpdate({ messageLossProbability: parseInt(e.target.value) / 100 })}
              className="w-full accent-[#66fcf1]"
            />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-2">
              Latency: {config.minLatency}-{config.maxLatency}ms
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={config.minLatency}
                onChange={(e) => onConfigUpdate({ minLatency: parseInt(e.target.value) })}
                className="w-20 bg-[#0b0c10] border border-[#45a29e] rounded px-2 py-1 text-sm"
                placeholder="Min"
              />
              <input
                type="number"
                value={config.maxLatency}
                onChange={(e) => onConfigUpdate({ maxLatency: parseInt(e.target.value) })}
                className="w-20 bg-[#0b0c10] border border-[#45a29e] rounded px-2 py-1 text-sm"
                placeholder="Max"
              />
            </div>
          </div>
         
<div>
  <label className="text-gray-400 text-sm block mb-2">
    Fork Probability: {((config.forkProbability || 0.1) * 100).toFixed(0)}%
  </label>
  <input
    type="range"
    min="0"
    max="50"
    value={(config.forkProbability || 0.1) * 100}
    onChange={(e) => onConfigUpdate({ forkProbability: parseInt(e.target.value) / 100 })}
    className="w-full accent-[#66fcf1]"
  />
</div>
        </div>
      </motion.div>

      {/* Scenarios */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl bg-[#1f2833] p-4 shadow-lg"
      >
        <h3 className="text-lg font-semibold text-[#66fcf1] mb-4">
          Test Scenarios
        </h3>
        
        <div className="space-y-2">
          {scenarios.map((scenario) => (
            <motion.button
              key={scenario.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onScenarioChange(scenario.id)}
              className={`w-full text-left p-3 rounded-lg transition ${
                config.scenario === scenario.id
                  ? 'bg-[#66fcf1] text-black'
                  : 'bg-[#0b0c10] hover:bg-[#45a29e] hover:text-black'
              }`}
            >
              <div className="font-semibold">{scenario.name}</div>
              <div className="text-xs opacity-75">{scenario.description}</div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};