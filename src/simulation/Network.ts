import { Node, NetworkConfig, SimulationState } from '../types';
import { Node as NodeClass } from './Node';
import { Block as BlockClass } from './Block';

export class Network {
  private nodes: Node[];
  private config: NetworkConfig;
  private currentRound: number;
  private roundHistory: any[];
  private activeForks: Map<number, Set<string>>; // height -> set of block IDs
  private sharedGenesis: BlockClass; // Shared genesis block for all nodes

  constructor(config: NetworkConfig, realUserAddress?: string) {
    this.config = config;
    this.currentRound = 0;
    this.nodes = [];
    this.roundHistory = [];
    this.activeForks = new Map();
    // Create shared genesis block that all nodes will use
    this.sharedGenesis = new BlockClass(0, 'genesis', null, 0);
    this.sharedGenesis.isFinalized = true;
    this.initializeNodes(realUserAddress);
  }

  private initializeNodes(realUserAddress?: string): void {
    // Create real user node if address provided
    if (realUserAddress) {
      const realNode = new NodeClass('node-1', realUserAddress, true, this.getRandomLatency(), this.sharedGenesis);
      this.nodes.push(realNode);
    }

    // Create simulated nodes with shared genesis
    const startIndex = realUserAddress ? 2 : 1;
    for (let i = startIndex; i <= this.config.nodeCount; i++) {
      const address = `0x${Math.random().toString(16).substr(2, 40)}`;
      const node = new NodeClass(`node-${i}`, address, false, this.getRandomLatency(), this.sharedGenesis);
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

  public async runRound(): Promise<SimulationState> {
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
      parentBlock.height // pass parent height; Block ctor will add +1
    );

    // FORK GENERATION: Create competing block with probability
    let competingBlock: BlockClass | null = null;
    const shouldCreateFork = Math.random() < (this.config.forkProbability || this.getForkProbability());
    
    if (shouldCreateFork && onlineNodes.length > 1 && this.currentRound > 2) {
      const otherNodes = onlineNodes.filter(node => node.id !== leader.id);
      const forkCreator = otherNodes[Math.floor(Math.random() * otherNodes.length)];
      
      // Fork creator uses their own last block as parent
      const forkParent = forkCreator.getLastBlock();
      if (forkParent) {
        competingBlock = new BlockClass(
          this.currentRound,
          forkCreator.id,
          forkParent.id,
          forkParent.height // pass parent height; Block ctor will add +1
        );
        
        // Track this fork
        const height = forkParent.height + 1;
        if (!this.activeForks.has(height)) {
          this.activeForks.set(height, new Set());
        }
        this.activeForks.get(height)!.add(newBlock.id);
        if (competingBlock) {
          this.activeForks.get(height)!.add(competingBlock.id);
        }
      }
    }

    // Leader ALWAYS adds their own block first (before propagation)
    leader.addBlock(newBlock);
    
    // If there's a competing block, fork creator adds it
    if (competingBlock) {
      const forkCreator = onlineNodes.find(n => n.id === competingBlock!.leaderId);
      if (forkCreator) {
        forkCreator.addBlock(competingBlock);
      }
    }

    // Propagate blocks to all OTHER nodes (leader already has their block)
    const propagationPromises: Promise<void>[] = [];

    this.nodes.forEach(node => {
      // Skip the leader (already has their block) and offline nodes
      if (!node.isOnline || node.id === leader.id) return;

      const promise = new Promise<void>(resolve => {
        setTimeout(() => {
          // Deliver main block first
          node.addBlock(newBlock);

          // Deliver competing block if it exists and this node didn't create it
          if (competingBlock && node.id !== competingBlock.leaderId) {
            node.addBlock(competingBlock);
          }

          resolve();
        }, node.latency);
      });

      propagationPromises.push(promise);
    });

    // **CRITICAL: Wait for all propagations to complete before calculating metrics**
    await Promise.all(propagationPromises);

    // Update finalization status
    this.updateFinalization();

    // Clean up resolved forks
    this.cleanupResolvedForks();

    // Calculate metrics AFTER propagation
    const commonPrefix = this.calculateCommonPrefix();
    const finalizedBlocks = this.countFinalizedBlocks();
    // Total blocks should be max chain length (longest chain), not sum of all chains
    const totalBlocks = Math.max(...this.nodes.map(node => node.chain.length), 1);
    const activeForksCount = this.countActiveForks();

    // Record round history
    this.roundHistory.push({
      round: this.currentRound,
      leader: leader.id,
      blocksCreated: competingBlock ? 2 : 1,
      chainHeight: Math.max(...this.nodes.map(n => n.chain.length)),
      forks: activeForksCount,
      commonPrefix: commonPrefix
    });

    return {
      isRunning: true,
      currentRound: this.currentRound,
      nodes: [...this.nodes],
      commonPrefix,
      finalizedBlocks,
      totalBlocks,
      forkRate: activeForksCount / Math.max(this.currentRound, 1),
      currentLeader: leader.id,
      roundHistory: [...this.roundHistory],
      activeForks: activeForksCount
    };
  }

  private getForkProbability(): number {
    switch (this.config.scenario) {
      case 'normal': return 0.02;
      case 'high-latency': return 0.4;
      case 'selfish-miner': return 0.3;
      case 'network-partition': return 0.5;
      default: return 0.1;
    }
  }

  private calculateCommonPrefix(): number {
    if (this.nodes.length === 0) return 0;
    
    // Filter only online nodes with chains
    const activeNodes = this.nodes.filter(node => node.isOnline && node.chain.length > 0);
    if (activeNodes.length === 0) return 0;
    // Get the minimum head height across active nodes; common prefix cannot exceed this
    const minHeadHeight = Math.min(...activeNodes.map(n => n.getLastBlock()?.height ?? 0));
    if (minHeadHeight < 0) return 0;

    let commonPrefixLength = 0;

    // Compare blocks by HEIGHT (0..minHeadHeight). If any node is missing a block at
    // a height or has an orphaned/different block, stop at that height.
    for (let height = 0; height <= minHeadHeight; height++) {
      const refBlock = activeNodes[0].getBlockAtHeight(height);
      if (!refBlock || refBlock.isOrphaned) break;

      const refId = refBlock.id;
      const allMatch = activeNodes.every(node => {
        const b = node.getBlockAtHeight(height);
        return !!b && !b.isOrphaned && b.id === refId;
      });

      if (allMatch) {
        commonPrefixLength++;
      } else {
        break;
      }
    }

    return commonPrefixLength;
  }

  private updateFinalization(): void {
    const maxHeight = Math.max(...this.nodes.map(node => node.getLastBlock()?.height ?? 0));

    this.nodes.forEach(node => {
      node.chain.forEach(block => {
        // A block is finalized if:
        // 1. It's not orphaned
        // 2. There are at least k blocks on top in the longest chain (measured by height)
        if (!block.isOrphaned && (maxHeight - block.height) >= this.config.confirmationDepth) {
          block.isFinalized = true;
        } else {
          block.isFinalized = false;
        }
      });
    });
  }

  private countFinalizedBlocks(): number {
    if (this.nodes.length === 0) return 0;
    
    // Count finalized blocks in the longest chain (node 0 for simplicity)
    return this.nodes[0].chain.filter(block => 
      block.isFinalized && !block.isOrphaned
    ).length;
  }

  private countActiveForks(): number {
    let activeForks = 0;

    // Check each height for multiple non-orphaned blocks
    const maxHeight = Math.max(...this.nodes.map(node => node.getLastBlock()?.height ?? 0));

    for (let height = 1; height <= maxHeight; height++) {
      const blockCounts = new Map<string, number>();

      this.nodes.forEach(node => {
        const b = node.getBlockAtHeight(height);
        if (b && !b.isOrphaned) {
          blockCounts.set(b.id, (blockCounts.get(b.id) || 0) + 1);
        }
      });

      if (blockCounts.size > 1) activeForks++;
    }

    return activeForks;
  }

  private cleanupResolvedForks(): void {
    const maxHeight = Math.max(...this.nodes.map(node => node.getLastBlock()?.height ?? 0));

    // Check each height in activeForks
    for (const [height, blockIds] of this.activeForks.entries()) {
      if (height <= maxHeight - this.config.confirmationDepth) {
        // Fork is old enough to be resolved
        const dominantBlockId = this.getDominantBlockAtHeight(height);
        
        if (dominantBlockId) {
          // Mark all other blocks as orphaned
          blockIds.forEach(blockId => {
            if (blockId !== dominantBlockId) {
              this.nodes.forEach(node => {
                const block = node.chain.find(b => b.id === blockId);
                if (block) {
                  block.isOrphaned = true;
                }
              });
            }
          });
          
          // Remove from active forks
          this.activeForks.delete(height);
        }
      }
    }
  }

  private getDominantBlockAtHeight(height: number): string | null {
    const blockCounts = new Map<string, number>();
    
    this.nodes.forEach(node => {
      const block = node.chain.find(b => b.height === height && !b.isOrphaned);
      if (block) {
        blockCounts.set(block.id, (blockCounts.get(block.id) || 0) + 1);
      }
    });
    
    if (blockCounts.size === 0) return null;
    
    // Return the block with highest support
    let dominantBlockId = '';
    let maxCount = 0;
    
    blockCounts.forEach((count, blockId) => {
      if (count > maxCount) {
        maxCount = count;
        dominantBlockId = blockId;
      }
    });
    
    return dominantBlockId;
  }

  public reset(): void {
    this.currentRound = 0;
    this.roundHistory = [];
    this.activeForks.clear();
    const realUserAddress = this.nodes.find(n => n.isRealUser)?.address;
    this.nodes = [];
    // Recreate shared genesis
    this.sharedGenesis = new BlockClass(0, 'genesis', null, 0);
    this.sharedGenesis.isFinalized = true;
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