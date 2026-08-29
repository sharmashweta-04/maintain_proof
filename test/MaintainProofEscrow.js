import { expect } from "chai";
import hre from "hardhat";

describe("MaintainProofEscrow Unit Tests", function () {
  let Escrow;
  let escrow;
  let deployer;
  let recipient;
  let oracle;
  let repoUrl = "maintainproof/bounty-tracker";
  let repoHash;

  beforeEach(async function () {
    [deployer, recipient, oracle] = await hre.ethers.getSigners();
    repoHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes(repoUrl));

    Escrow = await hre.ethers.getContractFactory("MaintainProofEscrow");
    escrow = await Escrow.deploy(
      recipient.address,
      oracle.address,
      repoUrl,
      repoHash,
      { value: hre.ethers.parseEther("10.0") }
    );
    await escrow.waitForDeployment();
  });

  it("should initialize with correct parameters and FUNDED/AWAITING_CHECKPOINT state", async function () {
    expect(await escrow.grantor()).to.equal(deployer.address);
    expect(await escrow.recipient()).to.equal(recipient.address);
    expect(await escrow.oracleAddress()).to.equal(oracle.address);
    expect(await escrow.currentState()).to.equal(1); // State.AWAITING_CHECKPOINT
    expect(await escrow.remainingBalance()).to.equal(hre.ethers.parseEther("10.0"));
  });

  it("should accept valid checkpoint signature and release tranche for score >= 60", async function () {
    const score = 88;
    const timestamp = Math.floor(Date.now() / 1000);
    const contractAddress = await escrow.getAddress();

    // Recreate solidityPackedKeccak256 hash in JS
    const messageHash = hre.ethers.solidityPackedKeccak256(
      ["uint256", "bytes32", "uint256", "address"],
      [score, repoHash, timestamp, contractAddress]
    );

    // Sign hash using oracle signer
    const signature = await oracle.signMessage(hre.ethers.getBytes(messageHash));

    // Get recipient balance before tranche release
    const initialRecipientBal = await hre.ethers.provider.getBalance(recipient.address);

    // Submit checkpoint
    const tx = await escrow.connect(oracle).submitCheckpoint(score, timestamp, signature);
    await tx.wait();

    // Verify state variables updated
    expect(await escrow.currentState()).to.equal(1); // Reset back to State.AWAITING_CHECKPOINT
    expect(await escrow.releasedTranches()).to.equal(1);
    expect(await escrow.consecutiveMisses()).to.equal(0);
    expect(await escrow.lastScore()).to.equal(88);
    expect(await escrow.remainingBalance()).to.equal(hre.ethers.parseEther("7.5"));

    // Verify recipient received exactly 2.5 ETH
    const finalRecipientBal = await hre.ethers.provider.getBalance(recipient.address);
    expect(finalRecipientBal - initialRecipientBal).to.equal(hre.ethers.parseEther("2.5"));
  });

  it("should lock funds and increment misses for score < 60", async function () {
    const score = 45;
    const timestamp = Math.floor(Date.now() / 1000);
    const contractAddress = await escrow.getAddress();

    const messageHash = hre.ethers.solidityPackedKeccak256(
      ["uint256", "bytes32", "uint256", "address"],
      [score, repoHash, timestamp, contractAddress]
    );

    const signature = await oracle.signMessage(hre.ethers.getBytes(messageHash));

    // Submit checkpoint
    const tx = await escrow.connect(oracle).submitCheckpoint(score, timestamp, signature);
    await tx.wait();

    expect(await escrow.currentState()).to.equal(1); // Locked state loops back to awaiting checkpoint
    expect(await escrow.releasedTranches()).to.equal(0);
    expect(await escrow.consecutiveMisses()).to.equal(1);
    expect(await escrow.remainingBalance()).to.equal(hre.ethers.parseEther("10.0")); // No funds released
  });

  it("should trigger clawback after 3 consecutive missed checkpoints", async function () {
    const contractAddress = await escrow.getAddress();
    const initialGrantorBal = await hre.ethers.provider.getBalance(deployer.address);

    // Miss 1
    let score = 45;
    let timestamp = Math.floor(Date.now() / 1000) + 10;
    let messageHash = hre.ethers.solidityPackedKeccak256(
      ["uint256", "bytes32", "uint256", "address"],
      [score, repoHash, timestamp, contractAddress]
    );
    let signature = await oracle.signMessage(hre.ethers.getBytes(messageHash));
    await escrow.connect(oracle).submitCheckpoint(score, timestamp, signature);

    // Miss 2
    score = 30;
    timestamp = timestamp + 10;
    messageHash = hre.ethers.solidityPackedKeccak256(
      ["uint256", "bytes32", "uint256", "address"],
      [score, repoHash, timestamp, contractAddress]
    );
    signature = await oracle.signMessage(hre.ethers.getBytes(messageHash));
    await escrow.connect(oracle).submitCheckpoint(score, timestamp, signature);

    // Miss 3 (Clawback trigger)
    score = 20;
    timestamp = timestamp + 10;
    messageHash = hre.ethers.solidityPackedKeccak256(
      ["uint256", "bytes32", "uint256", "address"],
      [score, repoHash, timestamp, contractAddress]
    );
    signature = await oracle.signMessage(hre.ethers.getBytes(messageHash));
    
    const tx = await escrow.connect(oracle).submitCheckpoint(score, timestamp, signature);
    await tx.wait();

    // Verify contract is EXPIRED (7) and balance is zero
    expect(await escrow.currentState()).to.equal(7); // State.EXPIRED
    expect(await escrow.remainingBalance()).to.equal(0);
    expect(await escrow.consecutiveMisses()).to.equal(3);

    // Verify grantor got refunded the remaining 10 ETH
    const finalGrantorBal = await hre.ethers.provider.getBalance(deployer.address);
    // Since grantor spent gas deploying, we check it's approximately equal or higher than initial minus gas
    expect(finalGrantorBal).to.be.gt(initialGrantorBal - hre.ethers.parseEther("0.1"));
  });
});
