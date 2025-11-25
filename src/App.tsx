import { useState, useEffect } from 'react'; 
import { motion, AnimatePresence } from 'framer-motion';
import { HeaderBar } from './components/HeaderBar';
import { ControlsPanel } from './components/ControlsPanel';
import { NetworkView } from './components/NetworkView';
import { ChainView } from './components/ChainView';
import { PropertiesPanel } from './components/PropertiesPanel';
import { MetricsPanel } from './components/MetricsPanel';
import { Footer } from './components/Footer';
import BlockExplorer from './components/BlockExplorer'; // Changed to default import
import { useMetaMask } from './hooks/useMetaMask';
import { Network } from './simulation/Network';
import { NetworkConfig, SimulationState, Block, ScenarioType } from './types';

const defaultConfig: NetworkConfig = {
  nodeCount: 5,
  minLatency: 100,
  maxLatency: 500,
  messageLossProbability: 0.1,
  confirmationDepth: 3,
  scenario: 'normal'
};

const scenarioConfigs: Record<ScenarioType, Partial<NetworkConfig>> = {
  'normal': { messageLossProbability: 0.1, minLatency: 100, maxLatency: 500 },
  'high-latency': { messageLossProbability: 0.3, minLatency: 500, maxLatency: 2000 },
  'selfish-miner': { messageLossProbability: 0.2, minLatency: 200, maxLatency: 800 },
  'network-partition': { messageLossProbability: 0.4, minLatency: 300, maxLatency: 1500 }
};

function App() {
  const { isConnected, account, connect, error } = useMetaMask();
  const [network, setNetwork] = useState<Network | null>(null);
  const [simulationState, setSimulationState] = useState<SimulationState | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [config, setConfig] = useState<NetworkConfig>(defaultConfig);
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);

  // Initialize network when MetaMask connects
  useEffect(() => {
    if (isConnected && account && !network) {
      const newNetwork = new Network(config, account);
      setNetwork(newNetwork);
      
      // Get initial state
      const initialState: SimulationState = {
        isRunning: false,
        currentRound: 0,
        nodes: newNetwork.getNodes(),
        commonPrefix: 1, // Genesis block
        finalizedBlocks: 0,
        totalBlocks: newNetwork.getNodes().reduce((sum, node) => sum + node.chain.length, 0),
        forkRate: 0,
        currentLeader: null,
        roundHistory: []
      };
      setSimulationState(initialState);
    }
  }, [isConnected, account, config]);

  // Simulation loop
  useEffect(() => {
    if (!isRunning || !network) return;

    const interval = setInterval(() => {
      const newState = network.runRound();
      setSimulationState(newState);
    }, 2000);

    return () => clearInterval(interval);
  }, [isRunning, network]);

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleNextRound = () => {
    if (network) {
      const newState = network.runRound();
      setSimulationState(newState);
    }
  };

  const handleReset = () => {
    if (network) {
      network.reset();
      const nodes = network.getNodes();
      const initialState: SimulationState = {
        isRunning: false,
        currentRound: 0,
        nodes,
        commonPrefix: 1,
        finalizedBlocks: 0,
        totalBlocks: nodes.reduce((sum, node) => sum + node.chain.length, 0),
        forkRate: 0,
        currentLeader: null,
        roundHistory: []
      };
      setSimulationState(initialState);
      setIsRunning(false);
    }
  };

  const handleConfigUpdate = (newConfig: Partial<NetworkConfig>) => {
    const updatedConfig = { ...config, ...newConfig };
    setConfig(updatedConfig);
    if (network) {
      network.updateConfig(updatedConfig);
    }
  };

  const handleScenarioChange = (scenario: ScenarioType) => {
    const scenarioConfig = scenarioConfigs[scenario];
    const newConfig = { ...config, ...scenarioConfig, scenario };
    setConfig(newConfig);
    if (network) {
      network.updateConfig(newConfig);
    }
  };

  const handleBlockClick = (block: Block) => {
    setSelectedBlock(block);
  };

  const closeModal = () => {
    setSelectedBlock(null);
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-white flex flex-col">
      <HeaderBar 
        isConnected={isConnected}
        account={account}
        onConnect={connect}
        error={error}
      />
      
      <div className="flex-1 grid grid-cols-12 gap-4 p-4">
        {/* Left Sidebar */}
        <div className="col-span-2">
          <ControlsPanel
            config={config}
            isRunning={isRunning}
            onStart={handleStart}
            onPause={handlePause}
            onNextRound={handleNextRound}
            onReset={handleReset}
            onConfigUpdate={handleConfigUpdate}
            onScenarioChange={handleScenarioChange}
          />
        </div>

        {/* Center Panel */}
        <div className="col-span-7 flex flex-col gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-[#1f2833] p-4 shadow-lg flex-1"
          >
            <h2 className="text-xl font-semibold text-[#66fcf1] mb-4">Network View</h2>
            {simulationState && (
              <NetworkView 
                nodes={simulationState.nodes}
                currentLeader={simulationState.currentLeader}
              />
            )}
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-[#1f2833] p-4 shadow-lg flex-1"
          >
            <h2 className="text-xl font-semibold text-[#66fcf1] mb-4">Blockchain View</h2>
            {simulationState && (
              <ChainView 
                nodes={simulationState.nodes}
                commonPrefix={simulationState.commonPrefix}
                confirmationDepth={config.confirmationDepth}
                onBlockClick={handleBlockClick}
              />
            )}
          </motion.div>
        </div>

        {/* Right Sidebar */}
        <div className="col-span-3 flex flex-col gap-4">
          <PropertiesPanel 
            simulationState={simulationState}
            config={config}
          />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl bg-[#1f2833] p-4 shadow-lg flex-1"
          >
            <h2 className="text-xl font-semibold text-[#66fcf1] mb-4">Metrics & Analytics</h2>
            {simulationState && (
              <MetricsPanel 
                roundHistory={simulationState.roundHistory}
                nodes={simulationState.nodes}
              />
            )}
          </motion.div>
        </div>
      </div>

      <Footer />

      <AnimatePresence>
        {selectedBlock && simulationState && (
          <BlockExplorer 
            block={selectedBlock}
            nodes={simulationState.nodes}
            onClose={closeModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;