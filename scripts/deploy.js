import hre from 'hardhat';

async function main() {
  // Load ethers explicitly from network connection in Hardhat 3
  const { ethers } = await hre.network.create();

  const [deployer, recipient, oracle] = await ethers.getSigners();

  console.log("==================================================");
  console.log("🎬 Deploying MaintainProofEscrow");
  console.log("==================================================");
  console.log("Deployer (Grantor) Address:", deployer.address);

  const repoUrl = "https://github.com/maintainproof/bounty-tracker";
  const repoHash = ethers.keccak256(ethers.toUtf8Bytes("maintainproof/bounty-tracker"));

  // Deploying contract and funding with 10 ETH
  const Escrow = await ethers.getContractFactory("MaintainProofEscrow");
  const escrow = await Escrow.deploy(
    recipient.address,
    oracle.address,
    repoUrl,
    repoHash,
    { value: ethers.parseEther("10.0") }
  );

  await escrow.waitForDeployment();
  const address = await escrow.getAddress();

  console.log("✅ Escrow Contract Deployed Successfully!");
  console.log("📝 Contract Address:", address);
  console.log("🎁 Recipient Wallet:", recipient.address);
  console.log("🔑 Oracle Wallet:", oracle.address);
  console.log("💰 Escrow Funding: 10.0 ETH");
  console.log("==================================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
