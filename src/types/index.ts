export interface Block {
  id: string;
  parentId: string | null;
  round: number;
  leaderId: string;
  timestamp: number;
  height: number;
  hash: string;
  transactions: string[];
  isFinalized: boolean;
}

export interface Node {
  id: string;
  address: string;
  chain: Block[];
  head: Block | null;
  isLeader: boolean;
  isRealUser: boolean;
  latency: number;
  isOnline: boolean;
  isAdversary: boolean;
  privateChain?: Block[];
  
  // Add method signatures
  addBlock(block: Block): void;
  getChain(): Block[];
  getLastBlock(): Block | null;
  getChainSize(): number;
}

export interface NetworkConfig {
  nodeCount: number;
  minLatency: number;
  maxLatency: number;
  messageLossProbability: number;
  confirmationDepth: number;
  scenario: ScenarioType;
}

export type ScenarioType = 'normal' | 'high-latency' | 'selfish-miner' | 'network-partition';

export interface SimulationState {
  isRunning: boolean;
  currentRound: number;
  nodes: Node[];
  commonPrefix: number;
  finalizedBlocks: number;
  totalBlocks: number;
  forkRate: number;
  currentLeader: string | null;
  roundHistory: RoundHistory[];
}

export interface RoundHistory {
  round: number;
  leader: string;
  blocksCreated: number;
  chainHeight: number;
  forks: number;
}