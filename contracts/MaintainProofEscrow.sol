// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title MaintainProofEscrow
 * @dev Escrow contract that releases ETH in tranches based on GitHub activity score signed by an oracle.
 */
contract MaintainProofEscrow is Ownable, ReentrancyGuard {
    using ECDSA for bytes32;

    enum State {
        FUNDED,
        AWAITING_CHECKPOINT,
        VERIFIED,
        REJECTED,
        TRANCHE_RELEASED,
        LOCKED,
        COMPLETED,
        EXPIRED
    }

    State public currentState;
    
    address public grantor;
    address public recipient;
    address public oracleAddress;
    
    bytes32 public repoHash;
    string public repoUrl;
    
    uint256 public initialBalance;
    uint256 public remainingBalance;
    uint256 public releasedTranches;
    uint256 public totalTranches = 4;
    uint256 public consecutiveMisses;
    uint256 public lastScore;
    uint256 public lastCheckpointTimestamp;
    
    event CheckpointSubmitted(uint256 score, State state, uint256 timestamp);
    event TrancheReleased(uint256 amount, uint256 trancheIndex, uint256 remaining);
    event ContractExpired(uint256 refundAmount);
    event ContractCompleted();

    constructor(
        address _recipient,
        address _oracleAddress,
        string memory _repoUrl,
        bytes32 _repoHash
    ) payable Ownable(msg.sender) {
        require(msg.value > 0, "Must fund escrow with ETH");
        require(_recipient != address(0), "Invalid recipient");
        require(_oracleAddress != address(0), "Invalid oracle");
        
        grantor = msg.sender;
        recipient = _recipient;
        oracleAddress = _oracleAddress;
        repoUrl = _repoUrl;
        repoHash = _repoHash;
        
        initialBalance = msg.value;
        remainingBalance = msg.value;
        currentState = State.FUNDED;
        
        // Transition to awaiting checkpoint for the first cycle
        currentState = State.AWAITING_CHECKPOINT;
    }

    /**
     * @notice Submit a new checkpoint score and release tranche if score >= 60.
     * @param score Weighted activity score (0-100).
     * @param timestamp Checkpoint timestamp to prevent replay attacks.
     * @param signature Cryptographic signature from the oracle.
     */
    function submitCheckpoint(
        uint256 score,
        uint256 timestamp,
        bytes calldata signature
    ) external nonReentrant {
        require(msg.sender == oracleAddress, "Only oracle can submit checkpoints");
        require(
            currentState == State.AWAITING_CHECKPOINT || 
            currentState == State.LOCKED || 
            currentState == State.TRANCHE_RELEASED, 
            "Contract not in valid state for checkpoint"
        );
        require(timestamp > lastCheckpointTimestamp, "Timestamp must be strictly newer");
        require(score <= 100, "Score cannot exceed 100");

        // Verify the signature
        // Hash of (score, repoHash, timestamp, contract address)
        bytes32 messageHash = keccak256(abi.encodePacked(score, repoHash, timestamp, address(this)));
        bytes32 ethSignedMessageHash = MessageHashUtils.toEthSignedMessageHash(messageHash);
        address signer = ethSignedMessageHash.recover(signature);
        require(signer == oracleAddress, "Invalid oracle signature");

        lastCheckpointTimestamp = timestamp;
        lastScore = score;

        emit CheckpointSubmitted(score, currentState, timestamp);

        if (score >= 60) {
            currentState = State.VERIFIED;
            consecutiveMisses = 0;
            
            // Release fixed 25% of initial balance
            uint256 trancheAmount = initialBalance / totalTranches;
            releasedTranches++;
            
            // If it's the final tranche or remaining balance is small, release everything
            if (releasedTranches >= totalTranches || remainingBalance <= trancheAmount) {
                uint256 finalRelease = remainingBalance;
                remainingBalance = 0;
                currentState = State.COMPLETED;
                emit TrancheReleased(finalRelease, releasedTranches, 0);
                emit ContractCompleted();
                payable(recipient).transfer(finalRelease);
            } else {
                remainingBalance -= trancheAmount;
                currentState = State.TRANCHE_RELEASED;
                emit TrancheReleased(trancheAmount, releasedTranches, remainingBalance);
                payable(recipient).transfer(trancheAmount);
                
                // Immediately ready for the next checkpoint
                currentState = State.AWAITING_CHECKPOINT;
            }
        } else {
            currentState = State.REJECTED;
            currentState = State.LOCKED;
            consecutiveMisses++;

            if (consecutiveMisses >= 3) {
                currentState = State.EXPIRED;
                uint256 refundAmount = remainingBalance;
                remainingBalance = 0;
                emit ContractExpired(refundAmount);
                emit ContractCompleted(); // Finalize lifecycle
                payable(grantor).transfer(refundAmount);
            } else {
                // Loop back to awaiting checkpoint for next cycle (funds stay locked for this cycle)
                currentState = State.AWAITING_CHECKPOINT;
            }
        }
    }

    /**
     * @notice Get contract current status
     */
    function getStatus() external view returns (
        State state,
        uint256 remaining,
        uint256 score,
        uint256 misses,
        uint256 tranches,
        uint256 timestamp
    ) {
        return (
            currentState,
            remainingBalance,
            lastScore,
            consecutiveMisses,
            releasedTranches,
            lastCheckpointTimestamp
        );
    }
}
