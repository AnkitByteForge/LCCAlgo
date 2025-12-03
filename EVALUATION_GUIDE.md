# Blockchain Consensus Simulator - Evaluation Guide

## Project Overview
A visual blockchain consensus simulator that demonstrates **Common-Prefix Property**, **Chain Quality**, and **Fork Resolution** in distributed blockchain networks.

---

## ✅ Critical Bugs Fixed (Latest)

### **ISSUE 1: Total Blocks (45) < Rounds (57)**
**Root Cause:** Total blocks was summing all node chains (including 6 copies of genesis for 6 nodes = 6 blocks before any rounds).

**Fix:** Changed to count longest chain length instead of sum.
```typescript
// Before: sum all chains (6 nodes × genesis = 6 blocks before round 1)
const totalBlocks = this.nodes.reduce((sum, node) => sum + node.chain.length, 0);

// After: longest chain only
const totalBlocks = Math.max(...this.nodes.map(node => node.chain.length), 1);
```
**Result:** Total blocks now equals rounds + 1 (genesis) when no message loss.

### **ISSUE 2: Common Prefix = 0 After 57 Rounds**
**Root Cause:** Genesis block height was 1 instead of 0 due to `height = parentHeight + 1` formula.

**Fix:** Special case for genesis block in Block constructor.
```typescript
// Before: genesis had height 1
this.height = parentHeight + 1;

// After: genesis has height 0
this.height = round === 0 && parentId === null ? 0 : parentHeight + 1;
```
**Result:** Common prefix now starts at 1 and grows correctly.

### **ISSUE 3: Total Forks (189) > Total Blocks (45)**
**Root Cause:** Metric showed cumulative sum of all forks across all rounds, not current active forks.

**Fix:** Changed to show active forks from latest round only.
```typescript
// Before: sum all historical forks
const totalForks = forkRateData.reduce((sum, forks) => sum + forks, 0);

// After: current active forks only
const currentActiveForks = roundHistory[roundHistory.length - 1].forks;
```
**Result:** Active Forks shows realistic count (0-5 typically).

### **ISSUE 4: Finalized 8.9% but Common Prefix = 0**
**Root Cause:** Height calculation bug prevented common prefix from being detected.

**Fix:** Genesis height fix resolved this automatically. Now common prefix and finalization align correctly.

---

## ✅ Previous Bugs Fixed

### 1. **Common Prefix Always Showing 0**
**Root Cause:** Each node created its own genesis block with unique IDs, so no blocks matched across nodes.

**Fix:** Created a single shared genesis block that all nodes reference.
- Modified `Network.ts` to create `sharedGenesis` in constructor
- Pass shared genesis to all `Node` constructors
- **Result:** Common prefix now starts at 1 (genesis) and grows correctly

### 2. **No Forks Visible**
**Root Cause:** Metrics were calculated synchronously before asynchronous block propagation completed.

**Fix:** Made `runRound()` async and await all propagation promises before calculating metrics.
```typescript
// Old: setTimeout(...) then immediately calculate metrics
// New: await Promise.all(propagationPromises) then calculate
```
- **Result:** Forks and common prefix now reflect actual network state

### 3. **Fork Detection Not Working**
**Root Cause:** 
- Nodes immediately removed competing blocks at same height
- Same block object shared across all nodes (same ID)

**Fix:** 
- Added explicit fork generation with probability
- Track active forks in `activeForks` Map
- Preserve competing blocks until finalization depth reached
- **Result:** Forks are now visible and tracked properly

### 4. **TypeScript Compilation Errors**
**Fixed:**
- Missing `activeForks` property in `SimulationState` (added to App.tsx initial states)
- Unused `Block` import in Network.ts (removed)
- Invalid `title` prop on Lucide icon (wrapped in div)
- Undefined `config.forkProbability` (added optional chaining)
- Wrong parameter count in `isBlockOrphaned` calls

---

## 🎯 Key Features to Demonstrate

### 1. **Common Prefix Property**
**What it is:** Number of initial blocks all nodes agree on (measured from genesis).

**How to show:**
- Start simulation with default settings
- Common prefix indicator shows at top of Blockchain View
- Shows "Common Prefix: X blocks" with visual indicator
- **Expected:** Starts at 1 (shared genesis), grows as nodes reach consensus

**How to explain:**
> "Common prefix represents blockchain finality. It's the deepest point where all honest nodes have identical chains. This is critical for transaction irreversibility."

### 2. **Fork Detection & Resolution**
**What it is:** When two blocks are created at the same height, creating competing chains.

**How to show:**
- Switch to "High Latency" scenario (Fork Probability: 40%)
- Run simulation for 10-20 rounds
- Watch Metrics Panel: "Total Forks" and "Forks per Round" charts
- Look for multiple blocks at same height in Blockchain View

**How to explain:**
> "Forks occur when network latency causes two leaders to propose blocks simultaneously. Our simulation shows how the protocol resolves these through majority selection and eventual finalization."

### 3. **Network Scenarios**

#### Normal Network
- Message Loss: 10%
- Latency: 100-500ms
- Fork Probability: 10%
- **Demo:** Stable growth, few forks, fast common prefix growth

#### High Latency
- Message Loss: 30%
- Latency: 500-2000ms
- Fork Probability: 40%
- **Demo:** Frequent forks, slower consensus, common prefix grows in steps

#### Selfish Miner
- One adversarial node (marked with ⚡)
- Fork Probability: 30%
- **Demo:** Show adversary attempting to create forks

#### Network Partition
- Half nodes offline (marked with 🔴)
- Fork Probability: 50%
- **Demo:** Reduced network capacity, more forks

---

## 🎤 Presentation Script (3 min)

### Opening (30 sec)
"I've built a blockchain consensus simulator that visualizes how distributed networks achieve agreement despite network delays and failures."

### Core Concepts (1 min)
1. **Common Prefix** (show indicator)
   - "This shows how many blocks all nodes agree on"
   - "Starts at genesis (1), grows as network confirms blocks"
   
2. **Forks** (switch to High Latency)
   - "When two blocks compete at same height"
   - "Network resolves by selecting block with most support"
   - Point to Total Forks metric

3. **Finalization** (point to cyan-bordered blocks)
   - "Blocks become finalized after k confirmations (confirmation depth)"
   - "Finalized blocks cannot be orphaned"

### Live Demo (1 min)
1. **Start:** Normal scenario, run 10 rounds
   - "See stable growth, common prefix increases"
   
2. **Switch:** High Latency scenario
   - "Notice more forks appearing"
   - "Common prefix grows more slowly"
   
3. **Show:** Metrics Panel
   - Chain Height Growth chart
   - Forks per Round chart
   - Node Statistics

### Technical Implementation (30 sec)
- "Built with React + TypeScript + Vite"
- "Async/await for realistic network simulation"
- "Shared genesis ensures common prefix starts correctly"
- "Fork generation and resolution with probabilistic modeling"

---

## 🐛 Technical Deep Dive (if asked)

### How Genesis Sharing Works
```typescript
// Network.ts
this.sharedGenesis = new BlockClass(0, 'genesis', null, 0);
// All nodes receive same genesis
new NodeClass(id, address, isReal, latency, this.sharedGenesis);
```

### How Async Propagation Works
```typescript
// Wait for all deliveries before metrics
const promises = nodes.map(node => 
  new Promise(resolve => setTimeout(() => {
    node.addBlock(block);
    resolve();
  }, node.latency))
);
await Promise.all(promises);
// NOW calculate commonPrefix and forks
```

### How Common Prefix is Calculated
```typescript
// Check each height starting from genesis
for (let height = 0; height < minHeight; height++) {
  const referenceBlock = nodes[0].getBlockAtHeight(height);
  const allMatch = nodes.every(n => 
    n.getBlockAtHeight(height)?.id === referenceBlock.id
  );
  if (allMatch) commonPrefix = height + 1;
  else break; // Stop at first divergence
}
```

### How Forks are Generated
```typescript
// Random fork creation based on scenario
if (Math.random() < forkProbability) {
  const competingBlock = new BlockClass(
    round, forkCreator.id, sameParent, sameHeight
  );
  // Both blocks delivered to nodes
}
```

---

## 📊 Recommended Demo Parameters

### To Show Lots of Forks
- Nodes: 8-12
- Message Loss: 30-50%
- Min Latency: 300ms
- Max Latency: 1500-2000ms
- Fork Probability: 40-50%
- Run: 20-30 rounds

### To Show Stable Consensus
- Nodes: 5
- Message Loss: 10%
- Latency: 100-500ms
- Fork Probability: 10%
- Run: 50+ rounds

---

## 🎯 Requirements Checklist

Based on your project image requirements:

✅ **Common-Prefix Property** - Shows number of agreed blocks  
✅ **Nodes, Rounds, Blocks** - All visualized in Network View  
✅ **Blockchain Integrity** - Chain validation and finalization  
✅ **Partition/Communication** - Network partition scenario  
✅ **Consensus Algorithm** - Leader-based block proposal  
✅ **Finality & Liveness** - Finalization after k confirmations  
✅ **Visualization** - Real-time network and chain views  
✅ **Metrics** - Round history, fork rates, chain growth

---

## 🔧 Quick Commands

```powershell
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 💡 Extra Features to Highlight

1. **MetaMask Integration** - Connect real wallet as a node
2. **Block Explorer** - Click any block to see details
3. **Real-time Metrics** - Charts showing performance over time
4. **Multiple Scenarios** - Preset network conditions
5. **Adjustable Parameters** - Live tuning of network conditions
6. **Adversary Nodes** - Selfish miner attack simulation
7. **Network Partition** - Show consensus under split network

---

## 🎓 Key Talking Points

1. **Why common prefix matters:**
   - Measures transaction finality
   - Critical for double-spend prevention
   - Shows protocol security

2. **Why we see forks:**
   - Network latency causes races
   - Multiple leaders can propose simultaneously
   - Protocol must handle gracefully

3. **How forks resolve:**
   - Nodes select block with most support
   - Losing blocks marked as orphaned
   - After k confirmations, choice is final

4. **Why shared genesis is critical:**
   - Provides common ancestor
   - Ensures common prefix >= 1
   - Foundation for all consensus

---

Good luck with your evaluation! 🚀
