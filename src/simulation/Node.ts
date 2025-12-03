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
  public orphanPool: Block[];

  constructor(id: string, address: string, isRealUser: boolean = false, latency: number = 100, sharedGenesis?: Block) {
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
    this.orphanPool = [] as Block[];

    // Use shared genesis if provided, otherwise create new one
    const genesis = sharedGenesis || new BlockClass(0, 'genesis', null, 0);
    if (!sharedGenesis) {
      genesis.isFinalized = true;
    }
    this.chain.push(genesis);
    this.head = genesis;
  }

  addBlock(block: Block): void {
    if (!this.isOnline) return;

    // If we already have this exact block, ignore
    if (this.chain.some(b => b.id === block.id)) return;

    // Ensure we don't keep multiple blocks for the same height in `chain`.
    // If a different block exists at this height, move the loser to `orphanPool` and
    // keep exactly one representative per height in `chain`.

    // Find parent block in our chain
    const parentBlock = this.chain.find(b => b.id === block.parentId);

    // Only accept block if we have its parent (or it's genesis)
    if (!parentBlock && block.parentId !== null) return; // Can't add block without parent

    // Find if there is an existing representative at this height
    const existingIndex = this.chain.findIndex(b => b.height === block.height);

    if (existingIndex !== -1) {
      const existingBlock = this.chain[existingIndex];
      if (existingBlock.id === block.id) return; // same block

      // Fork detected at this height. Deterministic tie-break by hash.
      if (block.hash < existingBlock.hash) {
        // New block wins: move existing to orphan pool and replace in main chain
        existingBlock.isOrphaned = true;
        this.orphanPool.push(existingBlock);
        block.isOrphaned = false;
        this.chain[existingIndex] = block;
      } else {
        // Existing wins: mark incoming as orphan and store it (do not insert duplicate)
        block.isOrphaned = true;
        this.orphanPool.push(block);
      }
    } else {
      // No block at this height yet: insert the block
      block.isOrphaned = false;
      this.chain.push(block);
    }

    // Recompute head: the head is the block with the greatest height among non-orphaned
    const nonOrphaned = this.chain.filter(b => !b.isOrphaned);
    if (nonOrphaned.length === 0) {
      this.head = null;
    } else {
      nonOrphaned.sort((a, b) => a.height - b.height);
      this.head = nonOrphaned[nonOrphaned.length - 1];
    }

    // Keep chain array ordered and containing only one block per height (representatives)
    this.chain.sort((a, b) => a.height - b.height);
  }

  getChain(): Block[] {
    return this.chain.sort((a, b) => a.height - b.height);
  }

  getLastBlock(): Block | null {
    return this.head;
  }

  getChainSize(): number {
    return this.chain.length;
  }

  hasBlockAtHeight(height: number, blockId: string): boolean {
    const block = this.chain.find(b => b.height === height);
    return block ? block.id === blockId : false;
  }

  getBlockAtHeight(height: number): Block | null {
    return this.chain.find(b => b.height === height) || null;
  }

  // Check if a block is orphaned (not in main chain)
  isBlockOrphaned(blockId: string): boolean {
    const block = this.chain.find(b => b.id === blockId);
    return block ? !!block.isOrphaned : false;
  }
}