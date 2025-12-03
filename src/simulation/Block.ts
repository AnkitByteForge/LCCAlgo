import { Block as BlockType } from '../types';

export class Block implements BlockType {
  public id: string;
  public parentId: string | null;
  public round: number;
  public leaderId: string;
  public timestamp: number;
  public height: number;
  public hash: string;
  public transactions: string[];
  public isFinalized: boolean;

  constructor(round: number, leaderId: string, parentId: string | null = null, parentHeight: number = 0) {
    this.id = `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.parentId = parentId;
    this.round = round;
    this.leaderId = leaderId;
    this.timestamp = Date.now();
    // Genesis block (round 0) should have height 0
    this.height = round === 0 && parentId === null ? 0 : parentHeight + 1;
    this.hash = this.generateHash();
    this.transactions = this.generateDummyTransactions();
    this.isFinalized = false;
  }

  private generateHash(): string {
    return `0x${Math.random().toString(16).substr(2, 16)}${Math.random().toString(16).substr(2, 16)}`;
  }

  private generateDummyTransactions(): string[] {
    const count = Math.floor(Math.random() * 3) + 1;
    return Array.from({ length: count }, (_, i) => 
      `tx-${this.round}-${i}-${Math.random().toString(36).substr(2, 9)}`
    );
  }
}