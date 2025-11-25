import { Node, NetworkConfig, SimulationState } from '../types';
import { Node as NodeClass } from './Node';
import { Block as BlockClass } from './Block';

export class Network {
  private nodes: Node[];
  private config: NetworkConfig;
  private currentRound: number;
  private roundHistory: any[];

  constructor(config: NetworkConfig, realUserAddress?: string) {
    this.config = config;
    this.currentRound = 0;
    this.nodes = [];
    this.roundHistory = [];
    this.initializeNodes(realUserAddress);
  }

  private initializeNodes(realUserAddress?: string): void {
    // Create real user node if address provided
    if (realUserAddress) {
      const realNode = new NodeClass('node-1', realUserAddress, true, this.getRandomLatency());
      this.nodes.push(realNode);
    }

    // Create simulated nodes
    const startIndex = realUserAddress ? 2 : 1;
    for (let i = startIndex; i <= this.config.nodeCount; i++) {
      const address = `0x${Math.random().toString(16).substr(2, 40)}`;
      const node = new NodeClass(`node-${i}`, address, false, this.getRandomLatency());
      this.nodes.push(node);
    }

    // Configure adversaries based on scenario
    this.configureAdversaries();
  }

  private configureAdversaries(): void {
    if (this.config.scenario === 'selfish-miner') {
      // Make one node adversarial for selfish mining
      const adversaryIndex = Math.floor(Math.random() * this.nodes.length);
      this.nodes[adversaryIndex].isAdversary = true;
    } else if (this.config.scenario === 'network-partition') {
      // Take some nodes offline for network partition
      const partitionSize = Math.floor(this.nodes.length / 2);
      for (let i = partitionSize; i < this.nodes.length; i++) {
        this.nodes[i].isOnline = false;
      }
    }
  }

  private getRandomLatency(): number {
    return Math.random() * (this.config.maxLatency - this.config.minLatency) + this.config.minLatency;
  }

  public runRound(): SimulationState {
    this.currentRound++;
    
    // Reset leader status
    this.nodes.forEach(node => node.isLeader = false);
    
    // Select random leader from online nodes
    const onlineNodes = this.nodes.filter(node => node.isOnline);
    const leaderIndex = Math.floor(Math.random() * onlineNodes.length);
    const leader = onlineNodes[leaderIndex];
    leader.isLeader = true;

    // Create new block
    const parentBlock = leader.getLastBlock();
    if (!parentBlock) throw new Error('No parent block found');

    const newBlock = new BlockClass(
      this.currentRound,
      leader.id,
      parentBlock.id,
      parentBlock.height
    );

    // Propagate block to all nodes (with latency and potential message loss)
    let blocksAdopted = 0;
    let forksDetected = 0;

    this.nodes.forEach(node => {
      if (!node.isOnline) return;

      // Simulate message loss
      if (Math.random() < this.config.messageLossProbability) {
        return;
      }

      // Simulate network latency
      setTimeout(() => {
        const currentHead = node.getLastBlock();
        node.addBlock(newBlock);
        
        // Check if fork occurred
        if (currentHead && currentHead.height === newBlock.height && currentHead.id !== newBlock.id) {
          forksDetected++;
        }
        blocksAdopted++;
      }, node.latency);
    });

    // Update finalization status
    this.updateFinalization();

    // Calculate metrics
    const commonPrefix = this.calculateCommonPrefix();
    const finalizedBlocks = this.countFinalizedBlocks();
    const totalBlocks = this.nodes.reduce((sum, node) => sum + node.chain.length, 0);

    // Record round history
    this.roundHistory.push({
      round: this.currentRound,
      leader: leader.id,
      blocksCreated: 1,
      chainHeight: Math.max(...this.nodes.map(n => n.chain.length)),
      forks: forksDetected
    });

    return {
      isRunning: true,
      currentRound: this.currentRound,
      nodes: [...this.nodes],
      commonPrefix,
      finalizedBlocks,
      totalBlocks,
      forkRate: forksDetected / this.nodes.length,
      currentLeader: leader.id,
      roundHistory: [...this.roundHistory]
    };
  }

  private calculateCommonPrefix(): number {
    if (this.nodes.length === 0) return 0;
    
    const chains = this.nodes.map(node => node.getChain());
    const minLength = Math.min(...chains.map(chain => chain.length));
    
    let prefix = 0;
    for (let i = 0; i < minLength; i++) {
      const blockId = chains[0][i].id;
      if (chains.every(chain => chain[i].id === blockId)) {
        prefix++;
      } else {
        break;
      }
    }
    return prefix;
  }

  private updateFinalization(): void {
    const maxHeight = Math.max(...this.nodes.map(node => node.chain.length));
    
    this.nodes.forEach(node => {
      node.chain.forEach(block => {
        block.isFinalized = (maxHeight - block.height) >= this.config.confirmationDepth;
      });
    });
  }

  private countFinalizedBlocks(): number {
    return this.nodes[0]?.chain.filter(block => block.isFinalized).length || 0;
  }

  public reset(): void {
    this.currentRound = 0;
    this.roundHistory = [];
    // Keep nodes but reset their chains
    const realUserAddress = this.nodes.find(n => n.isRealUser)?.address;
    this.nodes = [];
    this.initializeNodes(realUserAddress);
  }

  public getNodes(): Node[] {
    return [...this.nodes];
  }

  public getConfig(): NetworkConfig {
    return { ...this.config };
  }

  public updateConfig(newConfig: Partial<NetworkConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.configureAdversaries();
  }
}