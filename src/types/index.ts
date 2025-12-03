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
  isOrphaned?: boolean;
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
  
  // Methods
  addBlock(block: Block): void;
  getChain(): Block[];
  getLastBlock(): Block | null;
  getChainSize(): number;
  hasBlockAtHeight(height: number, blockId: string): boolean;
  getBlockAtHeight(height: number): Block | null;
}

export interface NetworkConfig {
  nodeCount: number;
  minLatency: number;
  maxLatency: number;
  messageLossProbability: number;
  confirmationDepth: number;
  scenario: ScenarioType;
  forkProbability?: number; // NEW: Control fork frequency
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
  activeForks: number; // NEW: Track active forks
}

export interface RoundHistory {
  round: number;
  leader: string;
  blocksCreated: number;
  chainHeight: number;
  forks: number;
  commonPrefix: number; // NEW: Track common prefix per round
}