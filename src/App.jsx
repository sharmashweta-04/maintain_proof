import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function App() {
  const [activeTab, setActiveTab] = useState('demo'); // 'demo' | 'pitch'
  const [selectedScenario, setSelectedScenario] = useState('week2');
  const [repoUrl, setRepoUrl] = useState('https://github.com/maintainproof/bounty-tracker');
  const [pipelineState, setPipelineState] = useState('idle'); // idle, offchain, bridge, onchain, done
  
  // Escrow Smart Contract States
  const [contractState, setContractState] = useState('AWAITING_CHECKPOINT');
  const [escrowBalance, setEscrowBalance] = useState(10.0);
  const [releasedTranches, setReleasedTranches] = useState(0);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [lastScore, setLastScore] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [signature, setSignature] = useState('');
  
  // UI and logs
  const [logs, setLogs] = useState([]);
  const [scoreBreakdown, setScoreBreakdown] = useState(null);
  const terminalEndRef = useRef(null);

  // Pitch Deck State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Hardcoded Tx history
  const [txHistory, setTxHistory] = useState([
    { hash: '0x1a82f3c...62a', method: 'DeployEscrow', block: '20491823', status: 'Success', amount: '10.0 ETH', date: '14 days ago' }
  ]);

  // Keyboard navigation for Pitch Deck
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeTab !== 'pitch') return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setCurrentSlide(prev => Math.min(5, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentSlide(prev => Math.max(0, prev - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen for fullscreen change events (e.g. if user exits via ESC key)
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Static Scenario Data matching pitch deck
  const scenarios = {
    week2: {
      score: 88,
      verdict: 'alive',
      loc: 480,
      files: 6,
      commitCount: 8,
      commits: [
        { msg: 'feat: Implement core state machine for tranche release', author: 'dev-alpha', score: 95 },
        { msg: 'refactor: Migrate signature verification to OpenZeppelin ECDSA', author: 'dev-alpha', score: 90 },
        { msg: 'test: Add comprehensive suite for lock conditions', author: 'dev-alpha', score: 100 },
        { msg: 'docs: Document API oracle interface and setup guidelines', author: 'contractor-beta', score: 85 }
      ],
      logs: [
        '🔍 [Analyzer] Starting analysis for repository: github.com/maintainproof/bounty-tracker',
        '🛰️ [Analyzer] Fetching commits since 2026-06-21T07:40:00Z...',
        '📦 [Analyzer] Found 8 commits by 2 contributors.',
        '🛠️ [Analyzer] Extracting metrics per commit...',
        '📊 [Analyzer] Commit 1: "feat: Implement..." - LOC +180/-12, distinct files: 3. Quality: 95/100',
        '📊 [Analyzer] Commit 2: "refactor: Migrate..." - LOC +85/-40, distinct files: 2. Quality: 90/100',
        '📊 [Analyzer] Commit 3: "test: Add..." - LOC +120/-5, distinct files: 2. Quality: 100/100',
        '📊 [Analyzer] Commit 4: "docs: Document..." - LOC +95/-0, distinct files: 1. Quality: 85/100',
        '⚠️ [Analyzer] Excluded 2 whitespace-only and single-bracket diff lines.',
        '📈 [Analyzer] Metrics summary:',
        '   - Clean Lines of Code (LOC) Changed: 480 lines (LOC Score: 38/40)',
        '   - Distinct Files Touched: 6 files (Files Score: 24/30)',
        '   - Commit message average quality: 92% (Quality Score: 26/30)',
        '🏆 [Analyzer] Combined Authenticity Score: 88/100. Status: ALIVE.',
        '🌁 [Bridge] Encapsulating payload: { score: 88, repoHash: "0x3ab8...4df", timestamp: 1782390234 }',
        '🔏 [Bridge] Signing payload with Oracle Private Key (0x59c6...90d)',
        '🔑 [Bridge] Oracle Signature: 0x8af53b...e71c9a',
        '⛓️ [On-Chain] Broadcasting submitCheckpoint(88, 1782390234, signature)...',
        '⏳ [On-Chain] Transaction pending... Hash: 0xf52b34a...31a8',
        '🎉 [On-Chain] Transaction confirmed in Block #2053912!',
        '💰 [On-Chain] Event: TrancheReleased(amount: 2.5 ETH, trancheIndex: 1, remaining: 7.5 ETH)',
        '🔄 [On-Chain] Escrow state transition: VERIFIED -> TRANCHE_RELEASED -> AWAITING_CHECKPOINT'
      ]
    },
    week4: {
      score: 45,
      verdict: 'dormant',
      loc: 8,
      files: 1,
      commitCount: 3,
      commits: [
        { msg: 'fix', author: 'dev-alpha', score: 10 },
        { msg: 'update index.html', author: 'dev-alpha', score: 30 },
        { msg: 'test changes', author: 'dev-alpha', score: 25 }
      ],
      logs: [
        '🔍 [Analyzer] Starting analysis for repository: github.com/maintainproof/bounty-tracker',
        '🛰️ [Analyzer] Fetching commits since 2026-07-05T07:40:00Z...',
        '📦 [Analyzer] Found 3 commits by 1 contributor.',
        '🛠️ [Analyzer] Extracting metrics per commit...',
        '🚨 [Analyzer] Warning: Commit message "fix" is flagged as near-zero signal (1 word).',
        '🚨 [Analyzer] Warning: Commit message "update index.html" has low signal.',
        '📊 [Analyzer] Commit 1: "fix" - LOC +2/-1, distinct files: 1. Quality: 10/100',
        '📊 [Analyzer] Commit 2: "update..." - LOC +4/-2, distinct files: 1. Quality: 30/100',
        '📊 [Analyzer] Commit 3: "test changes" - LOC +2/-0, distinct files: 1. Quality: 25/100',
        '📈 [Analyzer] Metrics summary:',
        '   - Clean Lines of Code (LOC) Changed: 8 lines (LOC Score: 12/40)',
        '   - Distinct Files Touched: 1 file (Files Score: 6/30)',
        '   - Commit message average quality: 21% (Quality Score: 27/30)',
        '⚠️ [Analyzer] Combined Authenticity Score: 45/100. Status: DORMANT.',
        '🌁 [Bridge] Encapsulating payload: { score: 45, repoHash: "0x3ab8...4df", timestamp: 1783600129 }',
        '🔏 [Bridge] Signing payload with Oracle Private Key (0x59c6...90d)',
        '🔑 [Bridge] Oracle Signature: 0x92da7b...61bc9b',
        '⛓️ [On-Chain] Broadcasting submitCheckpoint(45, 1783600129, signature)...',
        '⏳ [On-Chain] Transaction pending... Hash: 0xa8f219d...e19a',
        '🎉 [On-Chain] Transaction confirmed in Block #2059381!',
        '🔒 [On-Chain] Event: CheckpointRejected(score: 45, consecutiveMisses: 1)',
        '🔒 [On-Chain] State transition: REJECTED -> LOCKED. Funds remain frozen in escrow.',
        '🔄 [On-Chain] Escrow state transition: LOCKED -> AWAITING_CHECKPOINT (Miss: 1/3)'
      ]
    },
    week8: {
      score: 20,
      verdict: 'dormant',
      loc: 0,
      files: 0,
      commitCount: 0,
      commits: [],
      logs: [
        '🔍 [Analyzer] Starting analysis for repository: github.com/maintainproof/bounty-tracker',
        '🛰️ [Analyzer] Fetching commits since 2026-08-02T07:40:00Z...',
        '❌ [Analyzer] Zero commits found in the last 14 days.',
        '📈 [Analyzer] Metrics summary:',
        '   - Clean Lines of Code (LOC) Changed: 0 lines (LOC Score: 0/40)',
        '   - Distinct Files Touched: 0 files (Files Score: 0/30)',
        '   - Commit message average quality: 0% (Quality Score: 20/30 - baseline correction)',
        '⚠️ [Analyzer] Combined Authenticity Score: 20/100. Status: DORMANT.',
        '🌁 [Bridge] Encapsulating payload: { score: 20, repoHash: "0x3ab8...4df", timestamp: 1786019238 }',
        '🔏 [Bridge] Signing payload with Oracle Private Key (0x59c6...90d)',
        '🔑 [Bridge] Oracle Signature: 0xc982ea...fa12ba',
        '⛓️ [On-Chain] Broadcasting submitCheckpoint(20, 1786019238, signature)...',
        '⏳ [On-Chain] Transaction pending... Hash: 0xc13fa82...89ef',
        '🎉 [On-Chain] Transaction confirmed in Block #2071829!',
        '❌ [On-Chain] Event: CheckpointRejected(score: 20, consecutiveMisses: 3)',
        '⚠️ [On-Chain] 3 Consecutive missed checkpoints reached! Escalating to Clawback.',
        '💰 [On-Chain] Event: ContractExpired(refundAmount: 7.5 ETH, refundedTo: 0x90F8bf...244)',
        '🛑 [On-Chain] Escrow state transition: REJECTED -> LOCKED -> EXPIRED. Contract terminated.'
      ]
    }
  };

  // Historical Charts Data
  const chartData = [
    { name: 'Start', score: 100, balance: 10.0 },
    { name: 'Week 2', score: 88, balance: 7.5 },
    { name: 'Week 4', score: 45, balance: 7.5 },
    { name: 'Week 6', score: 62, balance: 5.0 },
    { name: 'Week 8', score: 20, balance: 0.0 }
  ];

  // Set initial scenario state on change
  useEffect(() => {
    resetScenarioState(selectedScenario);
  }, [selectedScenario]);

  const resetScenarioState = (scen) => {
    setPipelineState('idle');
    setLogs([]);
    setTxHash('');
    setSignature('');
    
    if (scen === 'week2') {
      setContractState('AWAITING_CHECKPOINT');
      setEscrowBalance(10.0);
      setReleasedTranches(0);
      setConsecutiveMisses(0);
      setLastScore(null);
      setScoreBreakdown(scenarios.week2);
    } else if (scen === 'week4') {
      setContractState('AWAITING_CHECKPOINT');
      setEscrowBalance(7.5);
      setReleasedTranches(1);
      setConsecutiveMisses(0);
      setLastScore(88);
      setScoreBreakdown(scenarios.week4);
    } else if (scen === 'week8') {
      setContractState('AWAITING_CHECKPOINT');
      setEscrowBalance(7.5);
      setReleasedTranches(1);
      setConsecutiveMisses(2);
      setLastScore(45);
      setScoreBreakdown(scenarios.week8);
    } else {
      setContractState('AWAITING_CHECKPOINT');
      setEscrowBalance(10.0);
      setReleasedTranches(0);
      setConsecutiveMisses(0);
      setLastScore(null);
      setScoreBreakdown({
        score: 0,
        verdict: 'dormant',
        loc: 0,
        files: 0,
        commitCount: 0,
        commits: []
      });
    }
  };

  // Simulate pipeline execution
  const runCheckpointCheck = () => {
    if (pipelineState !== 'idle' && pipelineState !== 'done') return;
    
    setPipelineState('offchain');
    setLogs([]);

    const currentScenario = selectedScenario === 'custom' ? generateCustomScenario() : scenarios[selectedScenario];
    setScoreBreakdown(currentScenario);

    let logCounter = 0;
    const logInterval = setInterval(() => {
      if (logCounter < currentScenario.logs.length) {
        const nextLog = currentScenario.logs[logCounter];
        setLogs(prev => [...prev, nextLog]);
        
        // Trigger pipeline animations based on logs text
        if (nextLog.includes('[Bridge]')) {
          setPipelineState('bridge');
        } else if (nextLog.includes('[On-Chain]')) {
          setPipelineState('onchain');
        }

        // Capture signature and tx hash in UI state
        if (nextLog.includes('Oracle Signature:')) {
          setSignature(nextLog.split('Oracle Signature: ')[1]);
        }
        if (nextLog.includes('Hash:')) {
          setTxHash(nextLog.split('Hash: ')[1]);
        }

        logCounter++;
      } else {
        clearInterval(logInterval);
        setPipelineState('done');
        
        // Update final state of contract
        if (selectedScenario === 'week2') {
          setContractState('AWAITING_CHECKPOINT');
          setEscrowBalance(7.5);
          setReleasedTranches(1);
          setConsecutiveMisses(0);
          setLastScore(88);
          setTxHistory(prev => [
            { hash: '0xf52b34a...31a8', method: 'submitCheckpoint', block: '2053912', status: 'Success', amount: '2.5 ETH', date: 'Just now' },
            ...prev
          ]);
        } else if (selectedScenario === 'week4') {
          setContractState('AWAITING_CHECKPOINT');
          setEscrowBalance(7.5);
          setReleasedTranches(1);
          setConsecutiveMisses(1);
          setLastScore(45);
          setTxHistory(prev => [
            { hash: '0xa8f219d...e19a', method: 'submitCheckpoint', block: '2059381', status: 'Rejected/Locked', amount: '0.0 ETH', date: 'Just now' },
            ...prev
          ]);
        } else if (selectedScenario === 'week8') {
          setContractState('EXPIRED');
          setEscrowBalance(0.0);
          setConsecutiveMisses(3);
          setLastScore(20);
          setTxHistory(prev => [
            { hash: '0xc13fa82...89ef', method: 'ClawbackRefund', block: '2071829', status: 'Success', amount: '7.5 ETH (Refund)', date: 'Just now' },
            { hash: '0xc13fa82...89ef', method: 'submitCheckpoint', block: '2071829', status: 'Expired', amount: '0.0 ETH', date: 'Just now' },
            ...prev
          ]);
        } else {
          const isSuccess = currentScenario.score >= 60;
          if (isSuccess) {
            setContractState('AWAITING_CHECKPOINT');
            setEscrowBalance(7.5);
            setReleasedTranches(1);
            setConsecutiveMisses(0);
            setLastScore(currentScenario.score);
            setTxHistory(prev => [
              { hash: '0x9d2fa8c...201b', method: 'submitCheckpoint', block: '2093812', status: 'Success', amount: '2.5 ETH', date: 'Just now' },
              ...prev
            ]);
          } else {
            setContractState('AWAITING_CHECKPOINT');
            setEscrowBalance(10.0);
            setReleasedTranches(0);
            setConsecutiveMisses(1);
            setLastScore(currentScenario.score);
            setTxHistory(prev => [
              { hash: '0x3cbfa21...129c', method: 'submitCheckpoint', block: '2093812', status: 'Rejected/Locked', amount: '0.0 ETH', date: 'Just now' },
              ...prev
            ]);
          }
        }
      }
    }, 450);
  };

  const generateCustomScenario = () => {
    const val = repoUrl.length % 3;
    const score = val === 0 ? 82 : (val === 1 ? 52 : 35);
    const verdict = score >= 60 ? 'alive' : 'dormant';
    const loc = val === 0 ? 320 : (val === 1 ? 14 : 0);
    const files = val === 0 ? 4 : (val === 1 ? 1 : 0);
    const commitCount = val === 0 ? 5 : (val === 1 ? 2 : 0);
    
    const commits = val === 0 ? [
      { msg: 'feat: Add analytics layout', author: 'git-pro', score: 85 },
      { msg: 'fix: Resolve compilation warnings', author: 'git-pro', score: 80 }
    ] : (val === 1 ? [
      { msg: 'update readme', author: 'git-lazy', score: 35 }
    ] : []);

    const logs = [
      `🔍 [Analyzer] Starting analysis for custom repository: ${repoUrl}`,
      `🛰️ [Analyzer] Querying git diffs for verification...`,
      `📦 [Analyzer] Found ${commitCount} commits.`,
      `📈 [Analyzer] Summary of parsed metrics:`,
      `   - LOC changed: ${loc} (LOC Score: ${val === 0 ? 30 : (val === 1 ? 10 : 0)}/40)`,
      `   - Unique files touched: ${files} (Files Score: ${val === 0 ? 20 : (val === 1 ? 8 : 0)}/30)`,
      `   - Message quality: ${val === 0 ? 'Good' : (val === 1 ? 'Low' : 'None')} (Quality Score: ${val === 0 ? 32 : (val === 1 ? 14 : 0)}/30)`,
      `🏆 [Analyzer] Combined Authenticity Score: ${score}/100. Verdict: ${verdict.toUpperCase()}`,
      `🌁 [Bridge] Packaging payload...`,
      `🔏 [Bridge] Signing with Oracle Key (0x59c6...90d)...`,
      `🔑 [Bridge] Oracle Signature: 0x5a18b...9c22a`,
      `⛓️ [On-Chain] Broadcasting submitCheckpoint(${score}, signature)...`,
      `⏳ [On-Chain] Transaction pending... Hash: 0x9d2fa8c...201b`,
      `🎉 [On-Chain] Transaction confirmed!`,
      score >= 60 
        ? `💰 [On-Chain] Score ${score} >= 60. Releasing Tranche. Status: TRANCHE_RELEASED.`
        : `🔒 [On-Chain] Score ${score} < 60. State: REJECTED -> LOCKED.`
    ];

    return {
      score,
      verdict,
      loc,
      files,
      commitCount,
      commits,
      logs
    };
  };

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased relative overflow-hidden select-none">
      
      {/* Background radial glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-cyan-900/10 blur-[120px] pointer-events-none animate-glow-cyan"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none animate-glow-purple"></div>

      {/* HEADER NAVBAR */}
      <nav className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-tr from-cyan-500 to-indigo-500 p-2 rounded-xl shadow-lg shadow-cyan-500/15">
            <svg className="w-6 h-6 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">MaintainProof</h1>
            <p className="text-xs text-slate-500 font-medium">AI-Scored Git Escrow Bridge</p>
          </div>
        </div>

        {/* Tab View Toggle */}
        <div className="flex items-center space-x-2 bg-slate-900/80 border border-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('demo')}
            className={`py-1.5 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${activeTab === 'demo' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            ⚡ Live Demo Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('pitch')}
            className={`py-1.5 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${activeTab === 'pitch' ? 'bg-indigo-500 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            🎬 Slide Pitch Deck
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 hidden md:inline-block">
            Oracle Network: ONLINE
          </span>
        </div>
      </nav>

      {/* RENDER VIEW ACCORDING TO ACTIVE TAB */}
      {activeTab === 'demo' ? (
        
        /* ⚡ LIVE DEMO DASHBOARD */
        <main className="max-w-[1600px] mx-auto p-6 space-y-6">
          
          {/* PITCH DECK DEMO CONTROLLER */}
          <section className="glass-card rounded-2xl p-6 relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="text-cyan-400">💡</span> Demo Pitch Deck Controller
                </h2>
                <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                  Simulate different project lifecycle milestones. Select a week to preload cached git data and observe how the smart contract reacts to AI score thresholds.
                </p>
              </div>
              
              {/* Scenarios */}
              <div className="grid grid-cols-3 gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800 self-start lg:self-auto w-full lg:w-auto">
                <button 
                  onClick={() => setSelectedScenario('week2')}
                  className={`py-2 px-4 rounded-lg text-xs font-semibold transition-all duration-300 ${selectedScenario === 'week2' ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/10' : 'text-slate-400 hover:text-white'}`}
                >
                  📅 Week 2 (High Activity)
                </button>
                <button 
                  onClick={() => setSelectedScenario('week4')}
                  className={`py-2 px-4 rounded-lg text-xs font-semibold transition-all duration-300 ${selectedScenario === 'week4' ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/10' : 'text-slate-400 hover:text-white'}`}
                >
                  📅 Week 4 (Lazy/Gaming)
                </button>
                <button 
                  onClick={() => setSelectedScenario('week8')}
                  className={`py-2 px-4 rounded-lg text-xs font-semibold transition-all duration-300 ${selectedScenario === 'week8' ? 'bg-rose-500 text-slate-950 font-bold shadow-md shadow-rose-500/10' : 'text-slate-400 hover:text-white'}`}
                >
                  📅 Week 8 (Dormant)
                </button>
              </div>
            </div>

            {/* Repo Input Box */}
            <div className="mt-6 flex flex-col md:flex-row items-stretch gap-3 border-t border-slate-900 pt-5">
              <div className="flex-1 relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none font-mono text-sm">
                  GIT://
                </span>
                <input 
                  type="text"
                  value={repoUrl}
                  onChange={(e) => {
                    setRepoUrl(e.target.value);
                    setSelectedScenario('custom');
                  }}
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl py-3 pl-14 pr-4 text-sm font-mono text-slate-200 focus:outline-none focus:border-cyan-500/80 transition-all duration-200"
                  placeholder="https://github.com/owner/repository"
                />
              </div>
              <button
                onClick={runCheckpointCheck}
                disabled={pipelineState !== 'idle' && pipelineState !== 'done'}
                className={`py-3 px-8 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 ${
                  pipelineState !== 'idle' && pipelineState !== 'done'
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : selectedScenario === 'week2'
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 shadow-lg shadow-cyan-500/10 active:scale-95'
                    : selectedScenario === 'week4'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/10 hover:brightness-110 active:scale-95'
                    : 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-lg shadow-rose-500/10 hover:brightness-110 active:scale-95'
                }`}
              >
                {pipelineState === 'idle' || pipelineState === 'done' ? 'Run Checkpoint Check' : 'Verifying...'}
              </button>
            </div>
          </section>

          {/* 3-LANE ARCHITECTURE PIPELINE */}
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* LANE 1: OFF-CHAIN ANALYSIS */}
            <div className={`glass-card rounded-2xl p-6 flex flex-col space-y-6 transition-all duration-500 ${pipelineState === 'offchain' ? 'glow-border-active ring-1 ring-cyan-500/20' : ''}`}>
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-cyan-500/10 p-2 rounded-lg text-cyan-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">1. Off-Chain AI Agent</h3>
                    <p className="text-xxs text-slate-500">GitHub API + Activity scoring</p>
                  </div>
                </div>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${pipelineState === 'offchain' ? 'bg-cyan-500/20 text-cyan-400 animate-pulse' : 'bg-slate-950 text-slate-600'}`}>
                  {pipelineState === 'offchain' ? 'Analyzing' : 'Ready'}
                </span>
              </div>

              {/* Score circular gauge */}
              <div className="flex flex-col items-center justify-center py-4 bg-slate-900/30 rounded-xl border border-slate-900/60 relative overflow-hidden">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="72" cy="72" r="58" stroke="currentColor" strokeWidth="6" className="text-slate-800/80" fill="transparent" />
                    <circle 
                      cx="72" 
                      cy="72" 
                      r="58" 
                      stroke="url(#gaugeGradient)" 
                      strokeWidth="8" 
                      strokeDasharray={364} 
                      strokeDashoffset={364 - (364 * (scoreBreakdown?.score || 0)) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out" 
                      fill="transparent" 
                    />
                    <defs>
                      <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                  </svg>
                  
                  <div className="absolute text-center">
                    <span className="text-4xl font-extrabold tracking-tight font-mono text-white">
                      {scoreBreakdown?.score || 0}
                    </span>
                    <span className="text-xs text-slate-600 block mt-0.5">SCORE</span>
                  </div>
                </div>
                
                <div className="mt-4 text-center">
                  <span className={`px-3 py-1 rounded-full text-xxs font-mono font-bold uppercase tracking-wider ${
                    (scoreBreakdown?.score || 0) >= 60 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' 
                      : (scoreBreakdown?.score || 0) > 0 
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/15'
                      : 'bg-slate-900 text-slate-600 border border-slate-800'
                  }`}>
                    Verdict: {(scoreBreakdown?.score || 0) >= 60 ? 'ALIVE' : 'DORMANT'}
                  </span>
                </div>
              </div>

              {/* Metrics Checklist */}
              <div className="space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Extracted Features</h4>
                
                <div className="bg-slate-900/30 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 block">LOC changed (cleaned)</span>
                    <span className="text-xs font-mono font-bold text-slate-200">+{scoreBreakdown?.loc || 0} lines</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-cyan-400 font-mono">{scoreBreakdown?.breakdown?.locScore || 0}/40</span>
                    <div className="w-16 h-1.5 bg-slate-900 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${((scoreBreakdown?.breakdown?.locScore || 0)/40)*100}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/30 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 block">Distinct files touched</span>
                    <span className="text-xs font-mono font-bold text-slate-200">{scoreBreakdown?.files || 0} files</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-cyan-400 font-mono">{scoreBreakdown?.breakdown?.filesScore || 0}/30</span>
                    <div className="w-16 h-1.5 bg-slate-900 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${((scoreBreakdown?.breakdown?.filesScore || 0)/30)*100}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/30 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 block">Commit Msg quality</span>
                    <span className="text-xs font-mono font-bold text-slate-200">
                      {(scoreBreakdown?.breakdown?.totalCommits || 0) > 0 ? 'Verified' : 'No Commits'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-cyan-400 font-mono">{scoreBreakdown?.breakdown?.qualityScore || 0}/30</span>
                    <div className="w-16 h-1.5 bg-slate-900 rounded-full mt-1.5 overflow-hidden">
                      <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${((scoreBreakdown?.breakdown?.qualityScore || 0)/30)*100}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Commits parsed */}
              <div className="flex-1 flex flex-col min-h-[160px]">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Commit Messages Parsed</h4>
                <div className="bg-slate-950 border border-slate-900 rounded-xl p-3 flex-1 overflow-y-auto space-y-2.5 max-h-[180px]">
                  {scoreBreakdown?.commits && scoreBreakdown.commits.length > 0 ? (
                    scoreBreakdown.commits.map((c, i) => (
                      <div key={i} className="text-xs bg-slate-900/40 p-2.5 rounded-lg border border-slate-900 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-slate-500 font-mono text-[10px] block mb-0.5">{c.author}</span>
                          <p className="text-slate-300 font-mono truncate">{c.msg}</p>
                        </div>
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          c.score >= 80 ? 'text-emerald-400 bg-emerald-950/40' : c.score >= 50 ? 'text-amber-400 bg-amber-950/40' : 'text-rose-400 bg-rose-950/40'
                        }`}>
                          {c.score}%
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-600 italic">
                      No commits registered in this checkpoint
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* LANE 2: TRUST BRIDGE (ORACLE) */}
            <div className={`glass-card rounded-2xl p-6 flex flex-col space-y-6 transition-all duration-500 ${pipelineState === 'bridge' ? 'glow-border-active ring-1 ring-cyan-500/20' : ''}`}>
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">2. Trust Bridge Oracle</h3>
                    <p className="text-xxs text-slate-500">Cryptographic data sealing</p>
                  </div>
                </div>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${pipelineState === 'bridge' ? 'bg-indigo-500/20 text-indigo-400 animate-pulse' : 'bg-slate-950 text-slate-600'}`}>
                  {pipelineState === 'bridge' ? 'Signing' : 'Ready'}
                </span>
              </div>

              {/* Oracle stats */}
              <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-900 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Oracle Wallet</span>
                  <span className="font-mono text-slate-200">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Signer Type</span>
                  <span className="font-mono text-indigo-400">ECDSA (secp256k1)</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Relayer Gas</span>
                  <span className="font-mono text-slate-200">22.4 Gwei</span>
                </div>
              </div>

              {/* Cryptographic Packaging */}
              <div className="space-y-4 flex-1 flex flex-col">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Signable Payload Pack</h4>
                
                <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 flex-1 space-y-4 flex flex-col justify-center min-h-[300px]">
                  <div>
                    <span className="text-xxs text-slate-500 font-mono block uppercase">uint256 score</span>
                    <div className="bg-slate-900 px-3 py-2 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-200 flex items-center justify-between">
                      <span>{scoreBreakdown?.score || 0}</span>
                      <span className="text-[10px] text-slate-600">dec</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xxs text-slate-500 font-mono block uppercase">bytes32 repoHash</span>
                    <div className="bg-slate-900 px-3 py-2 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-200 truncate flex items-center justify-between">
                      <span className="truncate">0x3ab82a84d9cfa29a1b0284d31489e2182049e2182390f4fa9b02a8e819fa3a4d</span>
                      <span className="text-[10px] text-slate-600 ml-2">hex</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xxs text-slate-500 font-mono block uppercase">uint256 timestamp</span>
                    <div className="bg-slate-900 px-3 py-2 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-200 flex items-center justify-between">
                      <span>{pipelineState === 'idle' ? 'Pending' : Math.floor(Date.now() / 1000)}</span>
                      <span className="text-[10px] text-slate-600">unix</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-900 pt-3">
                    <span className="text-xxs text-slate-500 font-mono block uppercase">bytes signature</span>
                    <div className={`p-3 rounded-lg border font-mono text-xs break-all transition-all duration-300 ${
                      signature 
                        ? 'bg-cyan-950/20 border-cyan-500/25 text-cyan-300' 
                        : 'bg-slate-900/40 border-slate-900 text-slate-600'
                    }`}>
                      {signature || '0x... (Waiting for off-chain score assessment)'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* LANE 3: ON-CHAIN ESCROW CONTRACT */}
            <div className={`glass-card rounded-2xl p-6 flex flex-col space-y-6 transition-all duration-500 ${pipelineState === 'onchain' ? 'glow-border-active ring-1 ring-cyan-500/20' : ''}`}>
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">3. On-Chain Escrow</h3>
                    <p className="text-xxs text-slate-500">Sepolia deployment state</p>
                  </div>
                </div>
                <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${
                  contractState === 'EXPIRED' 
                    ? 'bg-rose-500/20 text-rose-400 font-bold' 
                    : contractState === 'COMPLETED'
                    ? 'bg-emerald-500/20 text-emerald-400 font-bold'
                    : 'bg-indigo-500/20 text-indigo-400 font-bold'
                }`}>
                  {contractState}
                </span>
              </div>

              {/* Escrow Contract Metadata */}
              <div className="grid grid-cols-2 gap-4 bg-slate-900/30 p-4 rounded-xl border border-slate-900/60">
                <div>
                  <span className="text-xxs text-slate-500 block uppercase">Escrow Balance</span>
                  <span className="text-lg font-bold font-mono text-white">{escrowBalance.toFixed(1)} ETH</span>
                </div>
                <div>
                  <span className="text-xxs text-slate-500 block uppercase">Released Tranches</span>
                  <span className="text-lg font-bold font-mono text-cyan-400">{releasedTranches}/4</span>
                </div>
                <div>
                  <span className="text-xxs text-slate-500 block uppercase">Consecutive Misses</span>
                  <span className="text-xs font-bold font-mono text-rose-400">{consecutiveMisses}/3</span>
                </div>
                <div>
                  <span className="text-xxs text-slate-500 block uppercase">Last Activity Score</span>
                  <span className="text-xs font-bold font-mono text-slate-200">
                    {lastScore !== null ? `${lastScore}%` : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Smart Contract State Machine Visualizer */}
              <div className="space-y-3 flex-1 flex flex-col justify-center">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active State Flow</h4>
                
                <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between gap-1 text-[9px] font-mono text-center">
                    
                    <div className={`p-2 rounded-lg border w-[22%] font-bold transition-all duration-300 ${
                      contractState === 'FUNDED' ? 'bg-indigo-500 text-slate-950 border-indigo-400 shadow-md shadow-indigo-500/10' : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}>
                      FUNDED
                    </div>
                    
                    <div className="text-slate-700">➜</div>
                    
                    <div className={`p-2 rounded-lg border w-[22%] font-bold transition-all duration-300 ${
                      contractState === 'AWAITING_CHECKPOINT' ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/10 glow-border-active' : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}>
                      AWAITING
                    </div>
                    
                    <div className="text-slate-700">➜</div>
                    
                    <div className={`p-2 rounded-lg border w-[22%] font-bold transition-all duration-300 ${
                      contractState === 'VERIFIED' || contractState === 'TRANCHE_RELEASED' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/10' : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}>
                      RELEASED
                    </div>
                    
                    <div className="text-slate-700">➜</div>

                    <div className={`p-2 rounded-lg border w-[22%] font-bold transition-all duration-300 ${
                      contractState === 'COMPLETED' ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-md' : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}>
                      COMPLETE
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-900/80 pt-3">
                    <span className="text-[10px] text-slate-500 font-medium">Rejection Loop:</span>
                    <div className="flex items-center space-x-2 text-[9px] font-mono">
                      <div className={`px-2 py-1.5 rounded-lg border font-bold transition-all duration-300 ${
                        contractState === 'REJECTED' || contractState === 'LOCKED' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-900/40 border-slate-900 text-slate-600'
                      }`}>
                        LOCKED (Funds Stay)
                      </div>
                      <div className="text-slate-700">➜</div>
                      <div className={`px-2 py-1.5 rounded-lg border font-bold transition-all duration-300 ${
                        contractState === 'EXPIRED' ? 'bg-rose-500 text-slate-950 border-rose-400 animate-pulse' : 'bg-slate-900/40 border-slate-900 text-slate-600'
                      }`}>
                        EXPIRED (Clawback)
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-900 text-xxs text-slate-400 leading-normal flex items-start space-x-2">
                    <span className="text-cyan-400">ℹ️</span>
                    <span>
                      {contractState === 'AWAITING_CHECKPOINT' && 'Awaiting cryptographic proof of GitHub activity from the Oracle.'}
                      {contractState === 'TRANCHE_RELEASED' && 'Activity verified successfully! 2.5 ETH released. Resetting for next milestone.'}
                      {contractState === 'LOCKED' && 'Activity verification failed (Score < 60). Funds remain locked in contract.'}
                      {contractState === 'EXPIRED' && '3 consecutive check fails! Escrow expired. Remaining 7.5 ETH refunded to the grantor.'}
                      {contractState === 'COMPLETED' && 'Escrow completed successfully. All 4 tranches released.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Explorer hash */}
              <div className="border-t border-slate-900 pt-4 flex flex-col justify-end text-xs">
                <span className="text-slate-500 block mb-1">Explorer Links:</span>
                <div className="flex items-center justify-between bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
                  <span className="font-mono text-xxs text-slate-400 truncate max-w-[200px]">
                    {txHash || 'Waiting for transaction...'}
                  </span>
                  {txHash && (
                    <a 
                      href={`https://sepolia.etherscan.io/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 text-xxs font-bold hover:underline"
                    >
                      View Tx ↗
                    </a>
                  )}
                </div>
              </div>

            </div>
          </section>

          {/* TERMINAL LOG CONSOLE & VISUALIZATIONS */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* TERMINAL CONSOLE LOGS */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 flex flex-col h-[400px]">
              <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-4">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                  <span className="text-xs text-slate-400 font-mono ml-2">maintainproof-oracle-node ~ bash</span>
                </div>
                <button 
                  onClick={() => setLogs([])}
                  className="text-slate-600 hover:text-slate-300 text-xs font-mono"
                >
                  Clear logs
                </button>
              </div>
              
              <div className="flex-1 bg-slate-950 rounded-xl p-4 overflow-y-auto font-mono text-xs space-y-2 border border-slate-900">
                {logs.length > 0 ? (
                  logs.map((log, index) => {
                    let colorClass = 'text-slate-300';
                    if (log.includes('✅') || log.includes('🎉') || log.includes('Success')) colorClass = 'text-emerald-400';
                    else if (log.includes('⚠️') || log.includes('Warning') || log.includes('Locked')) colorClass = 'text-amber-400';
                    else if (log.includes('❌') || log.includes('Error') || log.includes('Expired')) colorClass = 'text-rose-400';
                    else if (log.includes('🔍') || log.includes('Analyzer')) colorClass = 'text-cyan-400';
                    else if (log.includes('🌁') || log.includes('Bridge')) colorClass = 'text-indigo-400';
                    
                    return (
                      <div key={index} className={`${colorClass} leading-relaxed break-all`}>
                        {log}
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-700 italic">
                    Press "Run Checkpoint Check" to spin up the analyzer and watch the execution logs stream in real-time...
                  </div>
                )}
                <div ref={terminalEndRef} />
              </div>
            </div>

            {/* HISTORICAL CHARTS */}
            <div className="glass-card rounded-2xl p-6 flex flex-col h-[400px]">
              <h3 className="text-sm font-semibold mb-1">Escrow & Activity Trends</h3>
              <p className="text-xxs text-slate-500 border-b border-slate-900 pb-4 mb-4">Historical audit logs of score vs. locked balance</p>
              
              <div className="flex-1 w-full min-h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorScore" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorBalance" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#475569" fontSize={9} fontFamily="monospace" />
                    <YAxis stroke="#475569" fontSize={9} fontFamily="monospace" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                      labelStyle={{ color: '#94a3b8' }}
                    />
                    <Area type="monotone" name="Activity Score" dataKey="score" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
                    <Area type="monotone" name="Escrow ETH" dataKey="balance" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-900/60 flex items-center justify-between text-xxs text-slate-500 font-mono">
                <span>Threshold release: 60%</span>
                <span className="text-cyan-400">Total funded: 10.0 ETH</span>
              </div>
            </div>

          </section>

          {/* RECENT TRANSACTIONS TABLE */}
          <section className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-5">
              <div>
                <h3 className="text-sm font-semibold">Smart Contract Audit Ledger</h3>
                <p className="text-xxs text-slate-500">Live transactions recorded on-chain</p>
              </div>
              <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800">
                Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-900/80 pb-2">
                    <th className="pb-3 font-semibold uppercase tracking-wider">Transaction Hash</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Method</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Block No</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Value</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider">Age</th>
                    <th className="pb-3 font-semibold uppercase tracking-wider text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/40">
                  {txHistory.map((tx, idx) => (
                    <tr key={idx} className="text-slate-300 hover:bg-slate-900/10">
                      <td className="py-3.5 text-slate-400 text-xxs truncate max-w-[150px]">{tx.hash}</td>
                      <td className="py-3.5 font-bold text-slate-200">{tx.method}</td>
                      <td className="py-3.5 text-slate-400">{tx.block}</td>
                      <td className="py-3.5 font-bold text-cyan-400">{tx.amount}</td>
                      <td className="py-3.5 text-slate-500">{tx.date}</td>
                      <td className="py-3.5 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.status === 'Success' 
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40' 
                            : tx.status === 'Rejected/Locked'
                            ? 'bg-amber-950/40 text-amber-400 border border-amber-900/40'
                            : 'bg-rose-950/40 text-rose-400 border border-rose-900/40'
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </main>
      ) : (
        
        /* 🎬 INTERACTIVE 6-SLIDE PITCH DECK */
        <main className={`max-w-[1400px] mx-auto p-6 flex flex-col items-center justify-center transition-all duration-300 ${isFullscreen ? 'fixed inset-0 bg-slate-950 z-[9999] p-12' : 'min-h-[calc(100vh-120px)]'}`}>
          
          {/* TOP CONTROLS FOR PRESENTATION */}
          <div className="w-full flex items-center justify-between mb-4 border-b border-slate-900 pb-3">
            <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono">
              <span>Use ◀ / ▶ arrows or Spacebar to navigate</span>
              <span>•</span>
              <span>Slide {currentSlide + 1} of 6</span>
            </div>
            
            <button 
              onClick={toggleFullscreen}
              className="py-1 px-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded border border-slate-800 text-xs font-mono flex items-center gap-1.5 transition-all duration-200"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
              </svg>
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen (F)'}
            </button>
          </div>

          {/* SLIDES DISPLAY CONTAINER */}
          <div className="w-full bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8 md:p-12 min-h-[550px] flex flex-col justify-between backdrop-blur-md relative overflow-hidden shadow-2xl">
            
            {/* Background glowing elements for slide context */}
            <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none"></div>
            <div className="absolute -bottom-40 -right-40 w-80 h-80 rounded-full bg-cyan-500/5 blur-[80px] pointer-events-none"></div>

            {/* SLIDE CONTENT AREA WITH TRANSITION */}
            <div className="flex-1 flex flex-col justify-center animate-fade-in">
              
              {/* SLIDE 1: TITLE, TEAM & PROBLEM */}
              {currentSlide === 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center h-full">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 px-4 py-1.5 rounded-full border border-cyan-500/20">
                      <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
                      <span className="text-xs text-cyan-400 font-mono tracking-wider uppercase font-bold">Hackathon Pitch</span>
                    </div>
                    
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent font-sans">
                      MaintainProof
                    </h1>
                    
                    <div className="text-xs text-slate-400 font-mono flex flex-wrap gap-x-4 gap-y-1">
                      <span><strong>Team:</strong> Decentered Agents</span>
                      <span>•</span>
                      <span><strong>Members:</strong> Alice (AI), Bob (Smart Contracts), Charlie (Bridge), Dave (Frontend)</span>
                    </div>

                    <p className="text-lg md:text-xl text-slate-300 font-medium leading-relaxed max-w-2xl border-l-2 border-cyan-500 pl-4 font-sans">
                      "We solve the exact problem this hackathon series is built to fight — the 98% hackathon abandonment rate."
                    </p>

                    <div className="space-y-2">
                      <span className="text-xs text-rose-500 font-mono font-bold uppercase tracking-wider block">The Problem Statement</span>
                      <p className="text-sm text-slate-450 leading-relaxed text-slate-450">
                        Grant programs, DAOs, and VCs release bounty/grant funds on a promise, with no reliable way to verify a funded project is still being worked on. An estimated 98% of hackathon projects go dormant within days of the closing ceremony — money and code, wasted.
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-4 flex justify-center">
                    <div className="relative w-60 h-60 bg-gradient-to-tr from-cyan-500/10 to-indigo-500/10 rounded-2xl border border-slate-800 flex flex-col items-center justify-center shadow-2xl p-6 text-center">
                      <div className="absolute inset-0 border border-cyan-500/20 rounded-2xl animate-pulse opacity-20"></div>
                      <span className="text-6xl font-extrabold tracking-tight text-white font-mono bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                        98%
                      </span>
                      <span className="text-xs text-slate-400 font-semibold mt-2 uppercase tracking-widest font-mono">
                        Abandonment
                      </span>
                      <p className="text-[10px] text-slate-500 mt-2 max-w-[180px] leading-relaxed">
                        of hackathon builds are abandoned immediately after presentation.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 2: SOLUTION & AI FACTORS */}
              {currentSlide === 1 && (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs text-cyan-400 font-mono font-bold tracking-widest uppercase">The Solution</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-1">
                      AI agent scores real activity ➜ smart contract releases escrow only if verified alive.
                    </h2>
                  </div>

                  {/* 4 Factor Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
                      <div className="text-cyan-400 text-xl p-2 bg-slate-950 rounded-lg">💻</div>
                      <div>
                        <h4 className="font-bold text-slate-200 text-sm">1. Code Quality</h4>
                        <p className="text-xs text-slate-400 leading-normal mt-1">
                          Evaluates meaningful diffs vs. trivial/whitespace-only changes, complexity of changes, and verifies logic changes rather than comment tweaks.
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
                      <div className="text-cyan-400 text-xl p-2 bg-slate-950 rounded-lg">📝</div>
                      <div>
                        <h4 className="font-bold text-slate-200 text-sm">2. Documentation Updates</h4>
                        <p className="text-xs text-slate-400 leading-normal mt-1">
                          Tracks changes in README, inline comments, and doc files alongside code. Real projects document architecture changes as they build.
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
                      <div className="text-cyan-400 text-xl p-2 bg-slate-950 rounded-lg">📈</div>
                      <div>
                        <h4 className="font-bold text-slate-200 text-sm">3. Feature Progress</h4>
                        <p className="text-xs text-slate-400 leading-normal mt-1">
                          Measures file spread across the repository, new modules/functions added, and verifies forward progression vs. repeating tweaks to identical lines.
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-xl flex items-start space-x-3">
                      <div className="text-cyan-400 text-xl p-2 bg-slate-950 rounded-lg">🔍</div>
                      <div>
                        <h4 className="font-bold text-slate-200 text-sm">4. Commit Authenticity</h4>
                        <p className="text-xs text-slate-400 leading-normal mt-1">
                          Analyzes message quality/specificity and commit timing patterns to filter out spam, automated bot cycles, or cron-generated padding.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Weight Summary Callout */}
                  <div className="bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 border border-indigo-500/20 p-4 rounded-xl text-center">
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">
                      👉 Each factor is independently weighted and capped, then combined into a single <strong className="text-cyan-400">Authenticity Score (0-100)</strong> submitted on-chain by the oracle.
                    </p>
                  </div>
                </div>
              )}

              {/* SLIDE 3: SOLUTION OVERVIEW */}
              {/* SLIDE 3: TECHNICAL ARCHITECTURE */}
              {currentSlide === 2 && (
                <div className="space-y-5">
                  <div>
                    <span className="text-xs text-indigo-400 font-mono font-bold tracking-widest uppercase">System Flow</span>
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-1 font-sans">
                      Technical Architecture Diagram
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* SVG Flow diagram */}
                    <div className="lg:col-span-8 bg-slate-950/80 p-5 rounded-2xl border border-slate-900/60">
                      <svg viewBox="0 0 1000 240" className="w-full h-auto">
                        <defs>
                          <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 1 L 10 5 L 0 9 z" fill="#4b5563" />
                          </marker>
                          <marker id="arrow-green" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                          </marker>
                          <marker id="arrow-red" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
                          </marker>
                        </defs>

                        {/* Nodes */}
                        <rect x="20" y="80" width="130" height="60" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                        <text x="85" y="110" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">GitHub API</text>
                        <text x="85" y="125" fill="#64748b" fontSize="8" textAnchor="middle">Pulls diffs & stats</text>

                        <line x1="150" y1="110" x2="200" y2="110" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />

                        <rect x="200" y="80" width="140" height="60" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                        <text x="270" y="110" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">AI Scoring Agent</text>
                        <text x="270" y="125" fill="#64748b" fontSize="8" textAnchor="middle">Scores diff quality 0-100</text>

                        <line x1="340" y1="110" x2="390" y2="110" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />

                        <rect x="390" y="80" width="140" height="60" rx="10" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                        <text x="460" y="110" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">Oracle Bridge</text>
                        <text x="460" y="125" fill="#64748b" fontSize="8" textAnchor="middle">Signs payload with key</text>

                        <line x1="530" y1="110" x2="580" y2="110" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />

                        <rect x="580" y="80" width="150" height="60" rx="10" fill="#1e1b4b" stroke="#312e81" strokeWidth="1.5" />
                        <text x="655" y="105" fill="#a5b4fc" fontSize="11" fontWeight="bold" textAnchor="middle">Escrow Contract</text>
                        <text x="655" y="120" fill="#6366f1" fontSize="8" fontWeight="bold" textAnchor="middle">submitCheckpoint()</text>
                        <text x="655" y="132" fill="#475569" fontSize="8" textAnchor="middle">Verifies sign & score</text>

                        {/* Decision Branches */}
                        <path d="M 730 100 L 790 60 L 840 60" fill="none" stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrow-green)" />
                        <text x="765" y="72" fill="#10b981" fontSize="8.5" fontWeight="bold">YES (Score ≥ 60)</text>

                        <rect x="840" y="30" width="140" height="50" rx="10" fill="#064e3b" stroke="#047857" strokeWidth="1" />
                        <text x="910" y="55" fill="#a7f3d0" fontSize="11" fontWeight="bold" textAnchor="middle">Wallet Payout</text>
                        <text x="910" y="68" fill="#10b981" fontSize="8" textAnchor="middle">Releases 25% tranche</text>

                        <path d="M 730 120 L 790 160 L 840 160" fill="none" stroke="#ef4444" strokeWidth="1.5" markerEnd="url(#arrow-red)" />
                        <text x="765" y="178" fill="#ef4444" fontSize="8.5" fontWeight="bold">NO (Score &lt; 60)</text>

                        <rect x="840" y="135" width="140" height="50" rx="10" fill="#4c0519" stroke="#9f1239" strokeWidth="1" />
                        <text x="910" y="160" fill="#fecdd3" fontSize="11" fontWeight="bold" textAnchor="middle">Lock Escrow</text>
                        <text x="910" y="173" fill="#ef4444" fontSize="8" textAnchor="middle">Funds stay. Miss count++</text>
                      </svg>
                    </div>

                    {/* Right side Callout Box */}
                    <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 p-5 rounded-2xl h-full flex flex-col justify-center space-y-4">
                      <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                        <span className="text-cyan-400">🛡️</span> Why It Can't Be Gamed
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Each grading metric (LOC, Files, Commits, Messages) is capped and evaluated independently.
                      </p>
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 font-mono text-[10px] text-slate-500 leading-normal">
                        "Spamming commit logs or padding a single signal with automated crons barely moves the score, protecting the escrow."
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 4: TECHNICAL ARCHITECTURE DIAGRAM */}
              {/* SLIDE 4: TECH STACK */}
              {currentSlide === 3 && (
                <div className="space-y-8">
                  <div>
                    <span className="text-xs text-cyan-400 font-mono font-bold tracking-widest uppercase">Technology Stack</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mt-1">
                      Integration Map & Framework Stack
                    </h2>
                    <p className="text-sm text-slate-400 mt-2">
                      How each architectural lane connects directly to our codebase and smart contract integration.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
                    {/* Layer 1 */}
                    <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between min-h-[180px]">
                      <div>
                        <div className="text-cyan-400 font-bold font-mono text-[10px] uppercase tracking-wider mb-2">AI Layer</div>
                        <h4 className="font-bold text-slate-200 text-sm">Commit/Diff Evaluator</h4>
                        <p className="text-xxs text-slate-400 leading-relaxed mt-2">
                          LLM prompt evaluator evaluating commit message descriptiveness and filtering patch contents for redundant formatting/braces.
                        </p>
                      </div>
                      <div className="text-xs text-slate-500 font-mono mt-4 pt-2 border-t border-slate-950">
                        Mapped to: <span className="text-cyan-400">githubAnalyzer.js</span>
                      </div>
                    </div>

                    {/* Layer 2 */}
                    <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between min-h-[180px]">
                      <div>
                        <div className="text-cyan-400 font-bold font-mono text-[10px] uppercase tracking-wider mb-2">Blockchain Layer</div>
                        <h4 className="font-bold text-slate-200 text-sm">Solidity Escrow Contract</h4>
                        <p className="text-xxs text-slate-400 leading-relaxed mt-2">
                          Deployed on Sepolia Testnet. Utilizes OpenZeppelin's cryptographically secure signature recover utility and reentrancy protections.
                        </p>
                      </div>
                      <div className="text-xs text-slate-500 font-mono mt-4 pt-2 border-t border-slate-950">
                        Mapped to: <span className="text-cyan-400">MaintainProofEscrow.sol</span>
                      </div>
                    </div>

                    {/* Layer 3 */}
                    <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between min-h-[180px]">
                      <div>
                        <div className="text-cyan-400 font-bold font-mono text-[10px] uppercase tracking-wider mb-2">Bridge Script</div>
                        <h4 className="font-bold text-slate-200 text-sm">Ethers.js Signing Client</h4>
                        <p className="text-xxs text-slate-400 leading-relaxed mt-2">
                          Signs the score payload with the oracle's local hot wallet and executes the on-chain submit checkpoint call.
                        </p>
                      </div>
                      <div className="text-xs text-slate-500 font-mono mt-4 pt-2 border-t border-slate-950">
                        Mapped to: <span className="text-cyan-400">oracleBridge.js</span>
                      </div>
                    </div>

                    {/* Layer 4 */}
                    <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between min-h-[180px]">
                      <div>
                        <div className="text-cyan-400 font-bold font-mono text-[10px] uppercase tracking-wider mb-2">Data & UI</div>
                        <h4 className="font-bold text-slate-200 text-sm">React + GitHub REST</h4>
                        <p className="text-xxs text-slate-400 leading-relaxed mt-2">
                          GitHub API pulls raw activity data, which is parsed and output live in the interactive presenter dashboard.
                        </p>
                      </div>
                      <div className="text-xs text-slate-500 font-mono mt-4 pt-2 border-t border-slate-950">
                        Mapped to: <span className="text-cyan-400">src/App.jsx</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SLIDE 5: ROADMAP */}
              {currentSlide === 4 && (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs text-indigo-400 font-mono font-bold tracking-widest uppercase">The Horizon</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mt-1">
                      Roadmap: To General-Purpose Grant Protocol
                    </h2>
                  </div>

                  {/* Vertical timeline staircase */}
                  <div className="relative border-l border-slate-800 ml-4 pl-8 space-y-6 pt-2">
                    
                    {/* Stage 1 */}
                    <div className="relative group">
                      <span className="absolute -left-12 top-0.5 bg-indigo-500 text-slate-950 font-mono font-bold text-xs h-8 w-8 rounded-full flex items-center justify-center border border-indigo-400">1</span>
                      <h4 className="font-bold text-sm text-slate-200">Stage 01: Prototype Submission (Current)</h4>
                      <p className="text-xs text-slate-450 mt-1 max-w-4xl text-slate-400">
                        GitHub REST scraping agent, secp256k1 oracle signing bridge, state-machine Solidity contract, and interactive pitch dashboard.
                      </p>
                    </div>

                    {/* Stage 2 */}
                    <div className="relative group">
                      <span className="absolute -left-12 top-0.5 bg-slate-900 text-slate-400 font-mono font-bold text-xs h-8 w-8 rounded-full flex items-center justify-center border border-slate-800 group-hover:border-cyan-500/30 group-hover:text-cyan-400 transition-all duration-300">2</span>
                      <h4 className="font-bold text-sm text-slate-200">Stage 02–03: Contributor Reputation & Multi-Repo</h4>
                      <p className="text-xs text-slate-405 mt-1 max-w-4xl text-slate-400">
                        Minting soulbound reputation NFTs for verified builders; tracking complex multi-repository projects and multi-grantor funding pools.
                      </p>
                    </div>

                    {/* Stage 3 */}
                    <div className="relative group">
                      <span className="absolute -left-12 top-0.5 bg-slate-900 text-slate-400 font-mono font-bold text-xs h-8 w-8 rounded-full flex items-center justify-center border border-slate-800 group-hover:border-cyan-500/30 group-hover:text-cyan-400 transition-all duration-300">3</span>
                      <h4 className="font-bold text-sm text-slate-200">Stage 04: Plug-and-Play Public API</h4>
                      <p className="text-xs text-slate-405 mt-1 max-w-4xl text-slate-400">
                        A general-purpose grant-verification protocol. Any DAO, VC, or hackathon organizer can instantiate their own custom verification rules and bounty pools.
                      </p>
                    </div>

                    {/* Stage 4 */}
                    <div className="relative group">
                      <span className="absolute -left-12 top-0.5 bg-slate-900 text-slate-400 font-mono font-bold text-xs h-8 w-8 rounded-full flex items-center justify-center border border-slate-800 group-hover:border-cyan-500/30 group-hover:text-cyan-400 transition-all duration-300">4</span>
                      <h4 className="font-bold text-sm text-slate-200">Stage 05: Singularity Protocol (Fully Autonomous Infrastructure)</h4>
                      <p className="text-xs text-slate-405 mt-1 max-w-4xl text-slate-400">
                        Cross-chain multi-collateral payouts, agent-governed arbitration for disputed checkpoints, and automated capital allocation algorithms.
                      </p>
                    </div>

                  </div>
                </div>
              )}

              {/* SLIDE 6: ROADMAP / GENERAL-PURPOSE PROTOCOL */}
              {/* SLIDE 6: IMPACT: WHO THIS IS FOR */}
              {currentSlide === 5 && (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs text-cyan-400 font-mono font-bold tracking-widest uppercase">The Impact</span>
                    <h2 className="text-3xl font-extrabold tracking-tight text-white mt-1">
                      Beyond This Hackathon — Infrastructure Anyone Funding Builders Can Use
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-2">
                      <span className="text-cyan-400 font-bold block text-sm">🏆 Hackathons</span>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Verify sponsor prize money funds projects that actually continue development post-ceremony.
                      </p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-2">
                      <span className="text-cyan-400 font-bold block text-sm">🗳️ DAOs</span>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Automate grant milestone verification without manual management or voter overhead.
                      </p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-2">
                      <span className="text-cyan-400 font-bold block text-sm">💼 VCs & Grants</span>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        De-risk early-stage funding with continuous, tamper-proof proof of ongoing work.
                      </p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-2">
                      <span className="text-cyan-400 font-bold block text-sm">🎓 Universities</span>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Verify student thesis and project progression tied to funded academic research grants.
                      </p>
                    </div>

                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-2">
                      <span className="text-cyan-400 font-bold block text-sm">🌐 Open Source</span>
                      <p className="text-[11px] text-slate-400 leading-normal">
                        Fund core maintainers transparently, directly tied to real, verifiable github contributions.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-900 flex justify-center">
                    <p className="text-base font-extrabold text-white font-mono tracking-wider">
                      MaintainProof turns <span className="text-cyan-400">"trust me"</span> into <span className="text-indigo-400">"verify me"</span>.
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* PITCH DECK FOOTER CONTROLS */}
            <div className="flex items-center justify-between border-t border-slate-900/60 pt-6 mt-8">
              <button 
                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                disabled={currentSlide === 0}
                className={`py-2 px-5 rounded-xl text-xs font-mono font-bold transition-all duration-200 ${
                  currentSlide === 0 
                    ? 'bg-slate-950 text-slate-800 cursor-not-allowed border border-slate-950' 
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:text-white'
                }`}
              >
                ◀ Previous Slide
              </button>

              {/* Dot Indicators */}
              <div className="flex items-center space-x-2">
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <button 
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      currentSlide === idx 
                        ? 'w-6 bg-cyan-500 shadow-md shadow-cyan-500/20' 
                        : 'w-2 bg-slate-800 hover:bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <button 
                onClick={() => {
                  if (currentSlide === 5) {
                    setActiveTab('demo');
                  } else {
                    setCurrentSlide(prev => Math.min(5, prev + 1));
                  }
                }}
                className="py-2 px-5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:brightness-110 text-slate-950 rounded-xl text-xs font-mono font-bold transition-all duration-200 shadow-lg shadow-cyan-500/5 active:scale-95"
              >
                {currentSlide === 5 ? 'Go to Live Demo ➔' : 'Next Slide ▶'}
              </button>
            </div>

          </div>
        </main>
      )}
    </div>
  );
}
