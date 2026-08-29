import { ethers } from 'ethers';
import dotenv from 'dotenv';
import { analyzeGithubActivity } from './githubAnalyzer.js';
import fs from 'fs';
import path from 'path';

// Load environment variables
dotenv.config();

async function main() {
  const args = process.argv.slice(2);
  const repoUrl = args[0] || 'https://github.com/facebook/react';
  const scenario = args[1] || null; // e.g. 'week2', 'week4', 'week8'

  console.log(`==================================================`);
  console.log(`🚀 MAINTAINPROOF ORACLE BRIDGE`);
  console.log(`==================================================`);
  console.log(`📂 Repository: ${repoUrl}`);
  if (scenario) {
    console.log(`🎭 Demo Scenario Override: ${scenario}`);
  }

  // 1. Load config from environment or use local Hardhat defaults
  const privateKey = process.env.ORACLE_PRIVATE_KEY || '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d'; // Hardhat Account #1
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const providerUrl = process.env.PROVIDER_URL || 'http://127.0.0.1:8545'; // Hardhat node

  if (!contractAddress) {
    console.error(`❌ Error: CONTRACT_ADDRESS environment variable is not set.`);
    console.log(`Please deploy the contract and add its address to the .env file.`);
    process.exit(1);
  }

  console.log(`🌐 Provider: ${providerUrl}`);
  console.log(`📝 Contract: ${contractAddress}`);

  // Setup Ethers provider & wallet
  const provider = new ethers.JsonRpcProvider(providerUrl);
  let wallet;
  try {
    wallet = new ethers.Wallet(privateKey, provider);
    console.log(`🔑 Oracle Wallet Address: ${wallet.address}`);
  } catch (err) {
    console.error(`❌ Error setting up wallet: ${err.message}`);
    process.exit(1);
  }

  // 2. RUN OFF-CHAIN ANALYSIS
  console.log(`\n[1/4 Off-Chain] Fetching and analyzing GitHub repository...`);
  const analysis = await analyzeGithubActivity(repoUrl, process.env.GITHUB_TOKEN, scenario);
  
  console.log(`--------------------------------------------------`);
  console.log(`✅ GitHub Analysis Complete!`);
  console.log(`📊 Score: ${analysis.score}/100`);
  console.log(`📢 Verdict: ${analysis.verdict.toUpperCase()}`);
  console.log(`📈 Breakdown:`);
  console.log(`   - Lines Changed (clean): ${analysis.breakdown.locChanged} (Score: ${analysis.breakdown.locScore}/40)`);
  console.log(`   - Unique Files Touched: ${analysis.breakdown.filesTouched} (Score: ${analysis.breakdown.filesScore}/30)`);
  console.log(`   - Commit Quality Score: ${analysis.breakdown.qualityScore}/30`);
  console.log(`   - Total Commits Found: ${analysis.breakdown.totalCommits}`);
  console.log(`--------------------------------------------------`);

  // 3. CRYPTOGRAPHIC SIGNING (TRUST BRIDGE)
  console.log(`\n[2/4 Trust Bridge] Packaging and hashing payload...`);
  const timestamp = Math.floor(Date.now() / 1000);
  const score = analysis.score;

  // Convert repo URL to a unique hash (repoHash)
  const repoHash = ethers.keccak256(ethers.toUtf8Bytes(analysis.repo));
  console.log(`🔑 Repo Hash: ${repoHash}`);
  console.log(`📅 Timestamp: ${timestamp}`);

  // Pack variables exactly matching Solidity's abi.encodePacked: keccak256(abi.encodePacked(score, repoHash, timestamp, contractAddress))
  const messageHash = ethers.solidityPackedKeccak256(
    ['uint256', 'bytes32', 'uint256', 'address'],
    [score, repoHash, timestamp, contractAddress]
  );
  console.log(`📦 Message Hash (Keccak256): ${messageHash}`);

  console.log(`✍️ Signing hash with Oracle Private Key...`);
  // signMessage will prep the \x19Ethereum Signed Message:\n32 prefix
  const signature = await wallet.signMessage(ethers.getBytes(messageHash));
  console.log(`🔏 Signature: ${signature}`);

  // 4. ON-CHAIN TRANSACTION
  console.log(`\n[3/4 On-Chain] Connecting to contract and submitting checkpoint...`);
  
  // Read contract ABI from Hardhat artifact
  let abi;
  try {
    const artifactPath = path.resolve('artifacts/contracts/MaintainProofEscrow.sol/MaintainProofEscrow.json');
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    abi = artifact.abi;
  } catch (err) {
    console.error(`❌ Error reading contract ABI. Run 'npx hardhat compile' first!`);
    process.exit(1);
  }

  const contract = new ethers.Contract(contractAddress, abi, wallet);

  try {
    console.log(`📡 Sending submitCheckpoint(${score}, ${timestamp}, signature)...`);
    const tx = await contract.submitCheckpoint(score, timestamp, signature);
    console.log(`⏳ Transaction pending...`);
    console.log(`🔗 Tx Hash: ${tx.hash}`);

    const receipt = await tx.wait();
    console.log(`✅ Transaction confirmed in block ${receipt.blockNumber}!`);

    // Query updated contract state
    const status = await contract.getStatus();
    const stateNames = [
      'FUNDED',
      'AWAITING_CHECKPOINT',
      'VERIFIED',
      'REJECTED',
      'TRANCHE_RELEASED',
      'LOCKED',
      'COMPLETED',
      'EXPIRED'
    ];

    console.log(`\n[4/4 On-Chain] Updated Escrow Contract Status:`);
    console.log(`   - Current State: ${stateNames[status[0]]}`);
    console.log(`   - Escrow Balance: ${ethers.formatEther(status[1])} ETH`);
    console.log(`   - Last Score: ${status[2].toString()}`);
    console.log(`   - Consecutive Misses: ${status[3].toString()}`);
    console.log(`   - Released Tranches: ${status[4].toString()}/4`);
    console.log(`==================================================`);

  } catch (err) {
    console.error(`❌ On-chain transaction failed: ${err.message}`);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
