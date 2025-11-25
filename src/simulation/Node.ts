import { Node as NodeType, Block } from '../types';
import { Block as BlockClass } from './Block';

export class Node implements NodeType {
  public id: string;
  public address: string;
  public chain: Block[];
  public head: Block | null;
  public isLeader: boolean;
  public isRealUser: boolean;
  public latency: number;
  public isOnline: boolean;
  public isAdversary: boolean;
  public privateChain: Block[];

  constructor(id: string, address: string, isRealUser: boolean = false, latency: number = 100) {
    this.id = id;
    this.address = address;
    this.chain = [];
    this.head = null;
    this.isLeader = false;
    this.isRealUser = isRealUser;
    this.latency = latency;
    this.isOnline = true;
    this.isAdversary = false;
    this.privateChain = [];

    // Create genesis block
    const genesis = new BlockClass(0, 'genesis', null, 0);
    this.chain.push(genesis);
    this.head = genesis;
  }

  addBlock(block: Block): void {
    if (!this.isOnline) return;

    // Find parent block
    const parentIndex = this.chain.findIndex(b => b.id === block.parentId);
    
    if (parentIndex !== -1 || block.parentId === null) {
      // Remove any blocks at the same height (handle forks)
      this.chain = this.chain.filter(b => b.height !== block.height);
      
      // Add the new block
      this.chain.push(block);
      this.chain.sort((a, b) => a.height - b.height);
      
      // Update head if this block extends the chain
      if (!this.head || block.height > this.head.height) {
        this.head = block;
      } else if (block.height === this.head.height) {
        // Same height, pick lexicographically smaller hash
        if (block.hash < this.head.hash) {
          this.head = block;
        }
      }
    }
  }

  getChain(): Block[] {
    return this.chain.sort((a, b) => a.height - b.height);
  }

  getLastBlock(): Block | null {
    return this.head;
  }

  // Helper method to get chain size (length)
  getChainSize(): number {
    return this.chain.length;
  }
}