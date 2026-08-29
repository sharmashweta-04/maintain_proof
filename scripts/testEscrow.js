import hre from 'hardhat';

async function main() {
  console.log("==================================================");
  console.log("🧪 RUNNING ESCROW FUNCTIONAL TESTS");
  console.log("==================================================");

  // Load ethers explicitly from network connection in Hardhat 3
  const { ethers } = await hre.network.create();

  const [deployer, recipient, oracle] = await ethers.getSigners();
  const repoUrl = "maintainproof/bounty-tracker";
  const repoHash = ethers.keccak256(ethers.toUtf8Bytes(repoUrl));

  console.log("Deployer Wallet:", deployer.address);
  console.log("Recipient Wallet:", recipient.address);
  console.log("Oracle Wallet:", oracle.address);

  // 1. Deploy Escrow
  console.log("\n[1/3] Deploying MaintainProofEscrow funded with 10.0 ETH...");
  const Escrow = await ethers.getContractFactory("MaintainProofEscrow");
  const escrow = await Escrow.deploy(
    recipient.address,
    oracle.address,
    repoUrl,
    repoHash,
    { value: ethers.parseEther("10.0") }
  );
  await escrow.waitForDeployment();
  const contractAddress = await escrow.getAddress();
  console.log("✅ Deployed at:", contractAddress);

  // Verify initial state
  let status = await escrow.getStatus();
  console.log(`Initial State: state=${status[0]} (AWAITING_CHECKPOINT), balance=${ethers.formatEther(status[1])} ETH, released=${status[4]}/4`);

  // 2. Submit success checkpoint (score = 88)
  console.log("\n[2/3] Submitting Checkpoint 1 (Score: 88, should release 2.5 ETH)...");
  const score = 88;
  const timestamp = Math.floor(Date.now() / 1000) + 10;

  const messageHash = ethers.solidityPackedKeccak256(
    ["uint256", "bytes32", "uint256", "address"],
    [score, repoHash, timestamp, contractAddress]
  );
  
  const signature = await oracle.signMessage(ethers.getBytes(messageHash));
  console.log("Oracle Signature:", signature);

  const tx = await escrow.connect(oracle).submitCheckpoint(score, timestamp, signature);
  await tx.wait();
  console.log("✅ Checkpoint submitted!");

  status = await escrow.getStatus();
  console.log(`Updated State: state=${status[0]} (AWAITING_CHECKPOINT), balance=${ethers.formatEther(status[1])} ETH, released=${status[4]}/4`);
  
  if (status[4].toString() === "1" && status[1] === ethers.parseEther("7.5")) {
    console.log("🎉 Tranche 1 release verified successfully! Recipient received 2.5 ETH.");
  } else {
    throw new Error("Tranche release verification failed!");
  }

  // 3. Submit 3 failed checkpoints to trigger clawback
  console.log("\n[3/3] Submitting 3 consecutive failed checkpoints (< 60) to trigger clawback...");
  
  // Miss 1
  let missScore = 45;
  let missTime = timestamp + 10;
  let hash = ethers.solidityPackedKeccak256(
    ["uint256", "bytes32", "uint256", "address"],
    [missScore, repoHash, missTime, contractAddress]
  );
  let sig = await oracle.signMessage(ethers.getBytes(hash));
  await (await escrow.connect(oracle).submitCheckpoint(missScore, missTime, sig)).wait();
  console.log("ℹ️ Miss 1 submitted. Balance:", ethers.formatEther((await escrow.getStatus())[1]), "ETH");

  // Miss 2
  missScore = 30;
  missTime = missTime + 10;
  hash = ethers.solidityPackedKeccak256(
    ["uint256", "bytes32", "uint256", "address"],
    [missScore, repoHash, missTime, contractAddress]
  );
  sig = await oracle.signMessage(ethers.getBytes(hash));
  await (await escrow.connect(oracle).submitCheckpoint(missScore, missTime, sig)).wait();
  console.log("ℹ️ Miss 2 submitted. Balance:", ethers.formatEther((await escrow.getStatus())[1]), "ETH");

  // Miss 3 (should trigger clawback)
  missScore = 20;
  missTime = missTime + 10;
  hash = ethers.solidityPackedKeccak256(
    ["uint256", "bytes32", "uint256", "address"],
    [missScore, repoHash, missTime, contractAddress]
  );
  sig = await oracle.signMessage(ethers.getBytes(hash));
  await (await escrow.connect(oracle).submitCheckpoint(missScore, missTime, sig)).wait();
  console.log("ℹ️ Miss 3 submitted. Balance:", ethers.formatEther((await escrow.getStatus())[1]), "ETH");

  status = await escrow.getStatus();
  console.log(`Final State: state=${status[0]} (EXPIRED), balance=${ethers.formatEther(status[1])} ETH, consecutiveMisses=${status[3]}/3`);

  if (status[0].toString() === "7" && status[1] === 0n) {
    console.log("🎉 Clawback and contract expiration verified successfully! All remaining funds refunded to Grantor.");
    console.log("\n==================================================");
    console.log("✅ ALL FUNCTIONAL TESTS PASSED SUCCESSFULLY!");
    console.log("==================================================");
  } else {
    throw new Error("Clawback verification failed!");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Test failed:", err);
    process.exit(1);
  });
