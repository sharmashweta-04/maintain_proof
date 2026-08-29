import { defineConfig } from "hardhat/config";
import hardhatEthers from "@nomicfoundation/hardhat-ethers";

const ethersPlugin = hardhatEthers.default || hardhatEthers;

export default defineConfig({
  solidity: {
    version: "0.8.24",
    settings: {
      evmVersion: "cancun",
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  plugins: [
    ethersPlugin
  ]
});
