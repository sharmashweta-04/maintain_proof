# MaintainProof 🛡️

MaintainProof is a working prototype of an AI agent + smart contract system that verifies ongoing GitHub repository activity and releases escrowed bounty funds in tranches only if genuine work continues.

---

## Architecture (3 Layers)

1.  **OFF-CHAIN**: GitHub API ➜ Feature Extractor ➜ AI Scoring Model ➜ Checkpoint Scheduler.
2.  **TRUST BRIDGE**: Node.js Oracle bridge that signs the package `(score, repoHash, timestamp)` using the oracle's private key.
3.  **ON-CHAIN**: Escrow Contract (`MaintainProofEscrow.sol`) with states:
    *   `FUNDED`
    *   `AWAITING_CHECKPOINT`
    *   `VERIFIED` / `REJECTED`
    *   `TRANCHE_RELEASED` / `LOCKED`
    *   `COMPLETED` / `EXPIRED` (3 consecutive missed checkpoints triggers a full refund/clawback to the grantor).

---

## Project Structure

```text
├── contracts/
│   └── MaintainProofEscrow.sol   # Solidity state-machine & tranche escrow contract
├── scripts/
│   ├── githubAnalyzer.js        # GitHub API commit parser & AI scoring model
│   ├── oracleBridge.js          # Oracle signing and contract submission script
│   ├── deploy.js                # Contract deployment script
│   └── testEscrow.js            # Functional verification test suite
├── src/
│   ├── App.jsx                  # High-fidelity dashboard, visual state machine & demo console
│   ├── main.jsx                 # Vite entry point
│   └── index.css                # Tailwind CSS v4 entry point
├── hardhat.config.js            # Hardhat 3 ESM configuration file
├── .env.example                 # Environment variables template
└── README.md                    # Project manual (this file)
```

---

## Getting Started

### 📋 Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 🛠️ Installation

Clone the repository and install npm packages in the root directory:

```bash
npm install
```

---

## Smart Contract & CLI Bridge

### 1. Compile Smart Contracts
Compile the Solidity contracts using Hardhat (targets Solidity `0.8.24` and the `cancun` EVM fork to support `mcopy` opcodes):

```bash
npx hardhat compile
```

### 2. Run Functional Tests
Execute the local integration test suite which deploys a simulated escrow contract, processes a successful check (score 88), confirms the 25% tranche transfer, and then simulates 3 consecutive missed checks to verify the automatic clawback refund to the grantor:

```bash
npx hardhat run scripts/testEscrow.js
```

### 3. Deploy & Run the Oracle Bridge (Live Mode)
To run the live oracle script:

1.  **Deploy the contract** to a local node or testnet:
    ```bash
    # Spin up a local hardhat node in terminal 1:
    npx hardhat node
    
    # Deploy contract in terminal 2:
    npx hardhat run scripts/deploy.js --network localhost
    ```
2.  **Configure environment variables**:
    Copy `.env.example` to `.env` and fill in the deployed contract address and your API keys:
    ```bash
    cp .env.example .env
    ```
3.  **Run the Oracle Bridge CLI**:
    Execute the bridge to run the GitHub analyzer, seal/sign the payload, and submit it on-chain:
    ```bash
    # Run analyzer on a repository:
    node scripts/oracleBridge.js https://github.com/facebook/react
    
    # Run with a demo scenario override to test state transitions:
    node scripts/oracleBridge.js https://github.com/facebook/react week4
    ```

---

## Frontend Dashboard

MaintainProof features an interactive React + Tailwind CSS v4 dashboard built to demonstrate the pitch workflow seamlessly without requiring local blockchain infrastructure or API limits.

### 1. Start the Dev Server
Run the local Vite server:

```bash
npm run dev
```

Open `http://localhost:3000` in your web browser.

### 2. Pitch Deck Demo Features
*   **Three-Lane Pipeline Visualizer**: Highlights blocks as data flows from the off-chain scraper, across the signature bridge, to the Sepolia Smart Contract.
*   **Preloaded Scenarios**:
    *   **Week 2 (High Activity - Score 88)**: Releases 2.5 ETH (25% of balance) and loops back to AWAITING.
    *   **Week 4 (Lazy/Gaming - Score 45)**: Rejects and locks the escrow (consecutive misses = 1).
    *   **Week 8 (Dormant - Score 20)**: Rejects third check, transitioning to EXPIRED, refunding the remaining 7.5 ETH to the grantor.
*   **Log Terminal Console**: Emulates live node output, listing metric evaluations, LOC counts, and transaction hashes in real-time.
*   **Interactive Charts**: Visualizes score vs. escrow balance trends over the milestones.
