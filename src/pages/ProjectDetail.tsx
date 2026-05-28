import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, RadialBarChart, RadialBar, Legend } from 'recharts';
import { 
  ArrowLeft, Bot, MessageSquare, ArrowUp, ShieldCheck, 
  Award, Calendar, Users, HelpCircle, HardDrive, 
  Send, Sparkles, AlertCircle, Heart, Coins, ExternalLink, ShieldAlert
} from 'lucide-react';
import { useFundStore } from '../store/fundStore';
import { useUserStore } from '../store/userStore';
import LifecycleEmissionCard from '../components/LifecycleEmissionCard';

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isConnected, profile, connectWallet, addFunds, updateProfile } = useUserStore();
  const { projects, upvoteProject, addComment, advanceProjectMilestone, investInProject } = useFundStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'fund' | 'proof' | 'discussion'>('overview');

  // Synchronize tab from url query parameters or routers State
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const tabParam = queryParams.get('tab');
    if (tabParam === 'proof' || tabParam === 'fund' || tabParam === 'overview' || tabParam === 'discussion') {
      setActiveTab(tabParam as any);
    } else if (location.state && (location.state as any).activeTab) {
      setActiveTab((location.state as any).activeTab);
    }
  }, [location]);
  const [newCommentText, setNewCommentText] = useState('');
  const [commentSuccess, setCommentSuccess] = useState(false);

  // Investment states
  const [investAmount, setInvestAmount] = useState<string>('20');
  const [success, setSuccess] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [investmentMode, setInvestmentMode] = useState<'solo' | 'team'>('solo');
  const [trialClaimedNotice, setTrialClaimedNotice] = useState<string>('');

  // Swap states
  const [swapType, setSwapType] = useState<'buy' | 'sell'>('buy');
  const [swapAmount, setSwapAmount] = useState<string>('20');
  const [swapSuccess, setSwapSuccess] = useState(false);
  const [swapSuccessMsg, setSwapSuccessMsg] = useState('');
  const [swapErrText, setSwapErrText] = useState('');

  // Local storage inventory helper for swaps
  const getLocalInventory = (): Record<string, number> => {
    if (typeof window === 'undefined') return {};
    const data = localStorage.getItem('vc_inventory');
    return data ? JSON.parse(data) : { "tok-1": 500, "tok-2": 150 };
  };

  const saveLocalInventory = (inv: Record<string, number>) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vc_inventory', JSON.stringify(inv));
    }
  };

  const localInventory = getLocalInventory();

  // Swap trigger handler
  const handleSwap = (e: React.FormEvent) => {
    e.preventDefault();
    setSwapErrText('');
    setSwapSuccess(false);

    if (!isConnected || !profile) {
      handleWalletFallback();
      return;
    }

    const val = Number(swapAmount);
    if (isNaN(val) || val <= 0) {
      setSwapErrText('请输入有效的数额（须大于 0）');
      return;
    }

    if (!project) return;

    const tokenBalance = localInventory[project.id] || 0;

    if (swapType === 'buy') {
      if (profile.balanceTON < val) {
        setSwapErrText(`钱包 TON 余额不足，无法买入。当前可用: ${profile.balanceTON} TON。`);
        return;
      }

      const boughtTokens = Number((val / project.tokenPrice).toFixed(2));
      
      updateProfile({
        balanceTON: Number((profile.balanceTON - val).toFixed(2))
      });

      const nextInv = { ...localInventory, [project.id]: (localInventory[project.id] || 0) + boughtTokens };
      saveLocalInventory(nextInv);

      setSwapSuccessMsg(`Swap广播成功！消耗 ${val} TON，兑购到 ${boughtTokens} ${project.agentTicker}`);
      setSwapSuccess(true);
      setSwapAmount('20');
    } else {
      if (tokenBalance < val) {
        setSwapErrText(`可售出的 $${project.agentTicker} 余额不足。当前持有: ${tokenBalance}`);
        return;
      }

      const receivedTON = Number((val * project.tokenPrice).toFixed(2));

      updateProfile({
        balanceTON: Number((profile.balanceTON + receivedTON).toFixed(2))
      });

      const nextInv = { ...localInventory, [project.id]: Math.max(0, Number((tokenBalance - val).toFixed(2))) };
      saveLocalInventory(nextInv);

      setSwapSuccessMsg(`Swap广播成功！卖出 ${val} ${project.agentTicker}，赎回 ${receivedTON} TON`);
      setSwapSuccess(true);
      setSwapAmount('10');
    }
  };

  // Invest handler
  const handleInvest = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!isConnected || !profile) {
      handleWalletFallback();
      return;
    }

    const amount = Number(investAmount);
    if (isNaN(amount) || amount <= 0) {
      setErrorText('请输入有效的认缴金额（须大于 0 TON）');
      return;
    }

    if (!project) return;

    if (investmentMode !== 'team' && amount < project.minInvestment) {
      setErrorText(`认缴金额不能低于当前项目的起认额 ${project.minInvestment} TON`);
      return;
    }
    if (investmentMode === 'team' && amount < 5) {
      setErrorText('团队拼团模式起认额不低于 5 TON。');
      return;
    }

    if (profile.balanceTON < amount) {
      setErrorText(`钱包 TON 余额不足。当前余额: ${profile.balanceTON} TON。您可以一键发放下方的新首投 5 TON 体验金！`);
      return;
    }

    const isInvested = investInProject(project.id, amount, profile.walletAddress);
    if (isInvested) {
      updateProfile({
        balanceTON: Number((profile.balanceTON - amount).toFixed(2))
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
      }, 5000);
    } else {
      setErrorText('交易广播异常，请重试');
    }
  };

  // 72H Sandbox Simulation State declarations
  const [currentHour, setCurrentHour] = useState<number>(0);
  const [simulatedProfit, setSimulatedProfit] = useState<number>(0);
  const [sandboxLogs, setSandboxLogs] = useState<Array<{ time: string; message: string; type: 'info' | 'success' | 'warn' | 'system' }>>([
    { time: "00:00:00", message: "🔒 [SYSTEM] 72H Live Sandbox Code Execution Simulator initialized.", type: 'system' },
    { time: "00:01:10", message: "⚙️ [AST AUDIT] AST structural check passed. Zero external re-entrancy vectors found.", type: 'success' },
    { time: "00:05:30", message: "📡 [NETWORK] Handshake established with TON decentralized proxy nodes.", type: 'info' }
  ]);

  const project = projects.find(p => p.id === id);

  const handleFastForward = (hoursToAdd: number) => {
    if (!project) return;
    const newHour = Math.min(72, currentHour + hoursToAdd);
    if (newHour === currentHour) return;

    setCurrentHour(newHour);
    const addedLogs: typeof sandboxLogs = [];
    const profitSegment = Number((Math.random() * 3.5 + 1.5).toFixed(2));
    setSimulatedProfit(p => Number((p + profitSegment).toFixed(2)));

    // Event timeline milestones mapping
    if (newHour >= 12 && currentHour < 12) {
      addedLogs.push(
        { time: "12:00:00", message: "🤖 [AGENT SIM] Autonomous telemetry scan active. Filtered 45 high-weight arbitrage triggers.", type: 'info' },
        { time: "12:45:00", message: `📈 [YIELD] High-frequency cross-DEX transaction complete! Generated profit: +${(profitSegment * 0.4).toFixed(2)} TON.`, type: 'success' }
      );
      if (project.milestones && project.milestones[0] && project.milestones[0].status !== 'completed') {
        advanceProjectMilestone(project.id, 0, 'completed');
        // Automatically make next milestone ongoing
        if (project.milestones[1] && project.milestones[1].status === 'pending') {
          advanceProjectMilestone(project.id, 1, 'ongoing');
        }
        addedLogs.push({ time: "13:00:00", message: "🏆 [MILESTONE 1 VERIFIED] Concept code draft review OK. Autoreleased 25% funds.", type: 'success' });
      }
    }
    if (newHour >= 24 && currentHour < 24) {
      addedLogs.push(
        { time: "24:00:00", message: "🌐 [COMMUNITY] Auto-posting Twitter and Telegram AI metrics updates.", type: 'info' },
        { time: "24:30:00", message: "⚙️ [DEPLOY] Deploying dynamic smart router test oracle to mainnet.", type: 'success' }
      );
      if (project.milestones && project.milestones[1] && project.milestones[1].status !== 'completed') {
        advanceProjectMilestone(project.id, 1, 'completed');
        if (project.milestones[2] && project.milestones[2].status === 'pending') {
          advanceProjectMilestone(project.id, 2, 'ongoing');
        }
        addedLogs.push({ time: "25:00:00", message: "🏆 [MILESTONE 2 VERIFIED] Decentralized deploy tested pass. Released 25% funds.", type: 'success' });
      }
    }
    if (newHour >= 48 && currentHour < 48) {
      addedLogs.push(
        { time: "48:00:00", message: "⚡ [STRESS TEST] Virtual load: 15,000 transactions/min. Solved dynamic memepool slippage.", type: 'info' },
        { time: "50:00:00", message: `💸 [FEE DISPATCH] Executed on-chain automatic multi-sig tax collection: +${(profitSegment * 0.8).toFixed(2)} TON.`, type: 'success' }
      );
      if (project.milestones && project.milestones[2] && project.milestones[2].status !== 'completed') {
        advanceProjectMilestone(project.id, 2, 'completed');
        if (project.milestones[3] && project.milestones[3].status === 'pending') {
          advanceProjectMilestone(project.id, 3, 'ongoing');
        }
        addedLogs.push({ time: "50:30:00", message: "🏆 [MILESTONE 3 VERIFIED] Scalability & pool seed parameters verified. Released 25% funds.", type: 'success' });
      }
    }
    if (newHour >= 72 && currentHour < 72) {
      addedLogs.push(
        { time: "71:59:00", message: "🛡️ [AUDIT] All compliance checkpoints crossed. Yield routing tables fully updated.", type: 'system' },
        { time: "72:00:00", message: "🎉 [CYCLE PASS] 72-Hour validation complete! Entering autonomous continuous routing mode.", type: 'success' }
      );
      if (project.milestones && project.milestones[3] && project.milestones[3].status !== 'completed') {
        advanceProjectMilestone(project.id, 3, 'completed');
        addedLogs.push({ time: "72:00:00", message: "🏆 [MILESTONE 4 VERIFIED] Fully Commercialized milestone reached! Enabled general AMM seed trading.", type: 'success' });
      }
    } else if (addedLogs.length === 0) {
      addedLogs.push({
        time: `${String(newHour).padStart(2, '0')}:00:00`,
        message: `🔄 [HEARTBEAT] Health ping stable. Node uptime: 100%. Simulated epoch yield: +${profitSegment} TON`,
        type: 'info'
      });
    }

    setSandboxLogs(prev => [...prev, ...addedLogs]);
  };

  const handleResetSandbox = () => {
    if (!project) return;
    setCurrentHour(0);
    setSimulatedProfit(0);
    setSandboxLogs([
      { time: "00:00:00", message: "↩️ [SYSTEM] Sandbox state re-initialized to Hour 0.", type: 'system' },
      { time: "00:01:10", message: "⚙️ [AST AUDIT] AST structural check passed. Zero external re-entrancy vectors found.", type: 'success' }
    ]);
    // Reset milestones back to pending/ongoing to allow re-run of the test sandbox!
    if (project.milestones) {
      advanceProjectMilestone(project.id, 0, 'ongoing');
      advanceProjectMilestone(project.id, 1, 'pending');
      advanceProjectMilestone(project.id, 2, 'pending');
      advanceProjectMilestone(project.id, 3, 'pending');
    }
  };

  const handleWalletFallback = () => {
    const randomHex = Math.random().toString(16).substring(2, 10);
    const mockAddress = `EQA7_v1b3C0d3R_${randomHex}_tOnKeEpeR`;
    connectWallet(mockAddress);
  };

  if (!project) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <Bot size={48} className="text-rose-500 mx-auto animate-bounce" />
        <h2 className="text-lg font-black text-white">未找到项目实例</h2>
        <p className="text-xs text-gray-400">
          该代币或众筹项目可能由于本地存储生命周期已被回收。
        </p>
        <Link 
          to="/explore" 
          className="inline-block px-5 py-2 bg-[#635BFF] text-white text-xs font-bold rounded-lg"
        >
          返回探索大厅
        </Link>
      </div>
    );
  }

  // Get Cover Gradient Index
  const getGradientIndex = (id: string) => {
    let sum = 0;
    for (let i = 0; i < id.length; i++) {
      sum += id.charCodeAt(sum % id.length);
    }
    const gradients = [
      'from-[#3B82F6] via-[#1E40AF] to-[#0F172A]',
      'from-[#10B981] via-[#065F46] to-[#0A0F1D]',
      'from-[#F59E0B] via-[#92400E] to-[#0D0B1A]',
      'from-[#EC4899] via-[#9D174D] to-[#0F0C1B]',
      'from-[#8B5CF6] via-[#5B21B6] to-[#080B1A]',
      'from-[#14B8A6] via-[#115E59] to-[#060812]'
    ];
    return gradients[sum % gradients.length];
  };

  const gradientClass = getGradientIndex(project.id);
  const isFinished = project.status === 'success';

  // Calculate simulated remaining days
  const getRemainingDays = () => {
    const end = new Date(project.endTime).getTime();
    const diff = end - Date.now();
    if (diff <= 0) return 0;
    return Math.ceil(diff / (24 * 3600 * 1000));
  };
  const remDays = getRemainingDays();

  // Simulated live income chart for success state / running model
  const simulatedHistory = [
    { day: "05-20", gas: 180, income: 85, payouts: 59 },
    { day: "05-21", gas: 210, income: 110, payouts: 77 },
    { day: "05-22", gas: 250, income: 140, payouts: 98 },
    { day: "05-23", gas: 310, income: 195, payouts: 136 },
    { day: "05-24", gas: 290, income: 180, payouts: 126 },
    { day: "05-25", gas: 360, income: 232, payouts: 162 },
    { day: "05-26", gas: 420, income: 284, payouts: 198 },
    { day: "05-27", gas: 480, income: 322, payouts: 225 }
  ];

  // Simulated Tx list representation
  const simulatedTxs = [
    { id: "tx-da2", action: "收取广告赞助", amount: "84.5 TON", from: "EQF1_sponsor_88", time: "2 小时前", status: "已确认" },
    { id: "tx-f1a", action: "高频博弈获利流", amount: "12.2 TON", from: "Ston.Fi Pool A", time: "5 小时前", status: "已确认" },
    { id: "tx-a09", action: "分账分派分红", amount: "-198.0 TON", from: "OSA 分税多签账户", time: "1 天前", status: "已结算分税" },
    { id: "tx-bca", action: "DEX 推理调用版税", amount: "44.0 TON", from: "EQA2_api_caller", time: "1 天前", status: "已确认" }
  ];

  const radialMilestoneData = (project.milestones || []).map((ms, index) => {
    let progressVal = 0;
    if (ms.status === 'completed') progressVal = 100;
    else if (ms.status === 'ongoing') progressVal = Math.min(99, 40 + (currentHour / 72) * 60);
    else progressVal = 10;
    
    let color = '#3B82F6';
    if (index === 0) color = '#10B981';
    else if (index === 1) color = '#635BFF';
    else if (index === 2) color = '#0EA5E9';
    else if (index === 3) color = '#F59E0B';

    return {
      name: ms.title,
      value: progressVal,
      fill: color
    };
  });

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    if (!isConnected) {
      handleWalletFallback();
      return;
    }

    const commentator = profile?.username || 'TON_Gamer_0x8b';
    addComment(project.id, newCommentText.trim(), commentator);
    setNewCommentText('');
    setCommentSuccess(true);
    setTimeout(() => setCommentSuccess(false), 2000);
  };

  const handleVote = () => {
    upvoteProject(project.id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 text-left select-none animate-in fade-in duration-200">
      {/* Back to feed anchor */}
      <Link 
        to="/explore" 
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition"
        title="Go Back"
      >
        <ArrowLeft size={13} />
        <span>返回项目探索Feed列表</span>
      </Link>

      {/* Hero Header Area */}
      <div className={`rounded-3xl bg-gradient-to-br ${gradientClass} border border-[#212652] overflow-hidden shadow-2xl relative min-h-[220px] flex flex-col justify-end p-6 md:p-8 space-y-4`}>
        {/* Subtle decorative mesh overlay */}
        <div className="absolute inset-0 bg-black/40 mix-blend-multiply pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          {/* Brand/Product titles */}
          <div className="space-y-2 max-w-2xl text-left">
            <span className="p-1 px-2 pb-1 bg-white/10 rounded border border-white/20 text-[9.5px] font-mono font-bold tracking-wider text-white">
              {project.category || 'DeFi Autonomous Robot'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <span>{project.agentName}</span>
              <span className="text-[#A5C0FF] font-mono font-normal text-lg">(${project.agentTicker})</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-200 font-medium leading-relaxed max-w-xl">
              {project.title}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-gray-300">
              <span className="bg-[#090A14]/70 p-1 px-2 rounded-md font-mono border border-gray-800">
                   多签发布人: {project.creatorAddress}
              </span>
              <span className="bg-[#090A14]/70 p-1 px-2 rounded-md font-sans border border-gray-800 flex items-center gap-1">
                   链上验证：
                <span className={project.onchainVerifyStatus === 'verified' ? 'text-emerald-400 font-bold' : 'text-gray-400'}>
                  {project.onchainVerifyStatus === 'verified' ? 'verified' : 'unverified'}
                </span>
              </span>
            </div>
          </div>

      {/* Grid: Wide core workflow tabs (left) and modular Lifecycle Emission Swapper (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Section: Wide Tabs layout */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header tabs row */}
          <div className="flex bg-[#0A0B16] border border-[#1C1F3F] p-1 rounded-xl scrollbar-thin overflow-x-auto w-full">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap px-4 ${
                activeTab === 'overview' ? 'bg-[#1C1A3F] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Overview (项目介绍)
            </button>
            <button
              onClick={() => setActiveTab('fund')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap px-4 ${
                activeTab === 'fund' ? 'bg-[#1C1A3F] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Fund (孵化/里程碑)
            </button>
            <button
              onClick={() => setActiveTab('proof')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap px-4 ${
                activeTab === 'proof' ? 'bg-[#1C1A3F] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Proof (链上存证)
            </button>
            <button
              onClick={() => setActiveTab('discussion')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap px-4 ${
                activeTab === 'discussion' ? 'bg-[#1C1A3F] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Discussion ({project.commentsCount || project.comments?.length || 0})
            </button>
          </div>

          {/* Tab content rendering logic */}
          <div className="bg-[#0C0E1D] border border-[#1A1F45] rounded-2xl p-6 min-h-[300px] text-left">
            {/* 1. Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-black text-white border-b border-[#21244E] pb-2 flex items-center gap-1.5">
                    <Bot size={15} className="text-[#635BFF]" />
                    <span>智能体设计与架构阐述</span>
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed font-sans">{project.description}</p>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans mt-2">
                    通过将核心大模型决策权和微调数据链锚定在 TON 的网络智能合约中，该 Agent 能够摆脱中心化控制器的干预，全天候自主读取 Telegram/Twitter 社交信号并执行对应的套利及内容孵化。
                  </p>
                </div>

                {/* RadialBarChart Milestone Tracker */}
                <div className="bg-[#121429] border border-[#212652] rounded-2xl p-5 text-left space-y-3">
                  <h4 className="text-xs font-black text-white flex items-center gap-1.5 uppercase font-sans text-[#A699FF]">
                    ⌛ 里程碑链上交付圆环雷达 (Milestones Completion Radial Radar)
                  </h4>
                  <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-[180px] h-[180px] shrink-0 relative flex items-center justify-center font-sans">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart 
                          cx="50%" 
                          cy="50%" 
                          innerRadius="20%" 
                          outerRadius="100%" 
                          barSize={12} 
                          data={radialMilestoneData}
                        >
                          <RadialBar
                            background={{ fill: '#141630' }}
                            clockWise
                            dataKey="value"
                            cornerRadius={5}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#090A14', borderColor: '#22254B', color: '#fff', fontSize: '10px' }}
                            formatter={(value: any, name: string, props: any) => [`${value}% 已交付`, props.payload.name]}
                          />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="absolute text-center">
                        <span className="text-[9px] text-gray-500 font-mono block">AVERAGE</span>
                        <span className="text-sm font-black text-emerald-400 font-mono">
                          {((radialMilestoneData.reduce((sum, d) => sum + d.value, 0)) / radialMilestoneData.length).toFixed(0)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                      {radialMilestoneData.map((ms, idx) => {
                        const originalMs = project.milestones?.[idx];
                        return (
                          <div key={idx} className="flex justify-between items-center text-[10.5px] bg-[#090A15]/60 p-2 rounded-lg border border-[#191D3E]/45">
                            <div className="flex items-center gap-2 max-w-[70%]">
                              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: ms.fill }} />
                              <span className="text-gray-300 font-bold truncate">{ms.name}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono text-white font-bold">{ms.value.toFixed(0)}%</span>
                              <span className={`text-[8.5px] px-1.5 py-0.2 rounded uppercase font-sans font-black ${
                                originalMs?.status === 'completed' ? 'bg-emerald-950/40 text-emerald-400' : originalMs?.status === 'ongoing' ? 'bg-sky-955/40 text-sky-400 animate-pulse' : 'bg-slate-900 text-gray-500'
                              }`}>
                                {originalMs?.status || 'pending'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Screenshot/Demo Placeholder Grid */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-200">系统沙盒运行截图 / 模拟器演示</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-[#121429] border border-[#212650] rounded-xl flex items-center gap-3.5">
                      <div className="p-2.5 bg-[#635BFF]/10 rounded-lg text-[#847BFF]">
                        <HardDrive size={18} />
                      </div>
                      <div className="text-left font-mono">
                        <span className="text-[10.5px] font-bold text-gray-200 block">AST 树自动化翻译模块</span>
                        <span className="text-[9px] text-gray-500">FunC V2 沙盒底层编译器就绪</span>
                      </div>
                    </div>
                    <div className="p-4 bg-[#121429] border border-[#212650] rounded-xl flex items-center gap-3.5">
                      <div className="p-2.5 bg-[#10B981]/10 rounded-lg text-emerald-400">
                        <Award size={18} />
                      </div>
                      <div className="text-left font-mono">
                        <span className="text-[10.5px] font-bold text-gray-200 block">AMM 联合曲线定价回测</span>
                        <span className="text-[9px] text-gray-500">滑点机制损耗低于百分之零点一</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 智能体真实多签交割和投资账本 */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between border-b border-[#21244E] pb-2">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5 uppercase font-sans text-indigo-300">
                      <Coins size={14} className="text-[#FF9F1A]" />
                      <span>智能体多签投资账本 (Multi-Sig Investment Ledger)</span>
                    </h3>
                  </div>

                  <div className="overflow-x-auto">
                    <div className="min-w-full inline-block align-middle">
                      <div className="overflow-hidden border border-[#21244D] rounded-xl bg-[#090A15]/85">
                        <table className="min-w-full divide-y divide-slate-800/40 text-xs text-left">
                          <thead>
                            <tr className="bg-[#121429]/95 text-gray-400 font-mono text-[9px] uppercase font-black">
                              <th className="p-3 pl-4">交易行动</th>
                              <th className="p-3">交割资产描述</th>
                              <th className="p-3">多签来源</th>
                              <th className="p-3">确认时间</th>
                              <th className="p-3 pr-4 text-center">预期年化 ROI 及变动报告 (Tooltip)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/25 font-mono">
                            {simulatedTxs.map((tx, idx) => {
                              // Expected ROI dynamic calculation as requested
                              const originalAmt = parseFloat(tx.amount);
                              const dynamicROI = (18.5 + (simulatedProfit * 1.25) + (project.progress * 0.15) - (idx * 3.5)).toFixed(2);
                              const simulatedROIValue = (originalAmt && originalAmt > 0) ? (originalAmt * (1 + parseFloat(dynamicROI) / 100)).toFixed(1) : 0;

                              return (
                                <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                                  <td className="p-3 pl-4 font-sans text-left">
                                    <span className="font-mono text-[10px] text-gray-500 block">#{tx.id}</span>
                                    <span className="text-white font-extrabold text-[11.5px] block">{tx.action}</span>
                                  </td>
                                  <td className={`p-3 font-bold ${tx.amount.startsWith('-') ? 'text-amber-400' : 'text-emerald-400'}`}>
                                    {tx.amount.startsWith('-') ? '' : '+'}{tx.amount}
                                  </td>
                                  <td className="p-3 text-gray-400 text-[10.5px] font-sans truncate max-w-[125px]" title={tx.from}>
                                    {tx.from}
                                  </td>
                                  <td className="p-3 text-gray-500 text-[10.5px]">
                                    <span>{tx.time}</span>
                                  </td>
                                  <td className="p-3 pr-4 text-center align-middle">
                                    {/* Tooltip Wrapper */}
                                    <div className="relative group/tool inline-block">
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#635BFF]/10 hover:bg-[#635BFF]/35 border border-[#635BFF]/35 text-[#A699FF] rounded-lg text-[10px] font-bold cursor-help transition">
                                        <span>ROI: {dynamicROI}%</span>
                                        <HelpCircle size={11} className="text-sky-300" />
                                      </span>

                                      {/* Tooltip block positioned absolute */}
                                      <div className="absolute right-0 bottom-full mb-2 hidden group-hover/tool:block w-70 p-4.5 bg-[#090A14] border border-[#21265E] rounded-xl shadow-2xl text-[10.5px] leading-relaxed z-50 text-gray-300 font-sans space-y-2 select-none animate-in fade-in duration-100">
                                        <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                                          <span className="font-semibold text-white uppercase tracking-wider text-[10px]">预计预期回报结算报表</span>
                                          <span className="text-[8px] bg-[#635BFF]/20 text-[#A699FF] rounded p-0.5 px-1 font-mono font-bold">LIVE ROI</span>
                                        </div>
                                        <p className="text-xs text-gray-400">
                                          该期交割对应合伙资产在当前自治算力表现与模拟累积利润评估下的实时对冲预期回报率：
                                        </p>
                                        <div className="bg-[#05060E] p-2 rounded border border-slate-800/60 font-mono text-[11px] flex justify-between items-center text-white">
                                          <span>预计预期 ROI:</span>
                                          <span className="text-emerald-400 font-black">{dynamicROI}%</span>
                                        </div>
                                        <div className="text-[10px] space-y-1 pt-1.5 border-t border-slate-800/40 text-gray-400 font-mono">
                                          <div className="flex justify-between">
                                            <span>智能体累积利润:</span>
                                            <span className="text-gray-200">+{simulatedProfit.toFixed(2)} TON</span>
                                          </div>
                                          <div className="flex justify-between">
                                            <span>众筹达成进度:</span>
                                            <span className="text-gray-200">{project.progress}%</span>
                                          </div>
                                          {originalAmt && originalAmt > 0 ? (
                                            <div className="flex justify-between border-t border-dashed border-slate-800/50 pt-1 text-white text-[10.5px]">
                                              <span>对应到手估算:</span>
                                              <span className="text-emerald-450 font-black">≈ {simulatedROIValue} TON</span>
                                            </div>
                                          ) : null}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Team Info */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-black text-white border-b border-[#21244E] pb-2 flex items-center gap-1.5">
                    <Users size={14} className="text-sky-400" />
                    <span>自治开发者团队成员构成和往期实绩</span>
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed bg-[#101224] p-3 rounded-xl border border-[#20234B]">
                    {project.teamDesc || "VibeCoder 自治开发者联盟团队。该团队核心研发团队具备 5 年以上的链上高频开发经历，由数位区块链智能合约科学家共同创立并维护。已经过多签安全沙盒全链路校验。"}
                  </p>
                </div>
              </div>
            )}

            {/* 2. Fund Tab */}
            {activeTab === 'fund' && (
              <div className="space-y-6 animate-in fade-in duration-100">
                {/* Creator Assurance model details banner */}
                <div className="p-4 bg-[#142A1D]/30 border border-emerald-900/40 rounded-xl space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    <span className="text-xs font-bold text-white uppercase">
                      保障模式: {project.assuranceMode === 'staked' ? 'Creator Assurance (Staked)' : 'Unstaked (无保障)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    {project.assuranceMode === 'staked' 
                      ? '该项目开发者已向多签共建金库质押了约 10,000 $VC。在里程碑完成审计并通过之前，募集款将锁在冷托管合约中，由平台和投资者联合掌控，平台手续费仅扣除 5%。'
                      : '该项目采用 Unstaked 自由释放模式，平台手续费提档至 15%，无开发者预质押担保，请投资者注意合理控制资金比例。'}
                  </p>
                </div>

                {/* Milestones timeline */}
                <div className="space-y-4 text-left">
                  <h3 className="text-xs font-bold text-white border-b border-[#21244E] pb-2">众筹释放里程碑时间线 (Milestone Timeline)</h3>
                  
                  <div className="space-y-4">
                    {(project.milestones || []).map((ms, index) => (
                      <div key={index} className="flex gap-4 items-start relative pl-2 group">
                        {/* Timeline visual bar */}
                        <div className="flex flex-col items-center">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                            ms.status === 'completed' ? 'bg-[#10B981] text-black' : ms.status === 'ongoing' ? 'bg-sky-500 text-black animate-pulse' : 'bg-gray-800 text-gray-500'
                          }`}>
                            {index + 1}
                          </span>
                          {index < (project.milestones || []).length - 1 && (
                            <div className="w-0.5 h-12 bg-gray-800 group-hover:bg-gray-700 transition" />
                          )}
                        </div>

                        {/* Title and condition */}
                        <div className="bg-[#101224] p-3 rounded-xl border border-[#1F234C] flex-1">
                          <div className="flex justify-between items-center text-[10.5px]">
                            <span className="font-bold text-white">{ms.title}</span>
                            <span className="bg-[#080916] px-1.5 py-0.2 rounded font-mono text-[9px] text-gray-400">
                              初始释放: {ms.releaseRadio}%
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1">解锁前置说明: {ms.condition}</p>
                          <span className={`text-[9px] font-bold block mt-1 uppercase ${
                            ms.status === 'completed' ? 'text-emerald-400' : ms.status === 'ongoing' ? 'text-sky-400' : 'text-gray-500'
                          }`}>
                            当前进度: {ms.status === 'completed' ? '已核验并通过' : ms.status === 'ongoing' ? '正在加速开发中' : '锁定未解锁'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Jump to fund button overlay */}
                {!isFinished && (
                  <div className="pt-2 text-center">
                    <button
                      onClick={() => navigate(`/fund/${project.id}`)}
                      className="px-6 py-2 bg-[#635BFF] hover:bg-[#5048E5] text-white text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                      立即参与投资
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 3. Proof Tab - 72H Sandbox Simulation Console */}
            {activeTab === 'proof' && (
              <div className="space-y-6 animate-in fade-in duration-150">
                <div className="bg-gradient-to-br from-[#110E34] to-[#0A0B1A] border border-[#26215D] rounded-2xl p-5 relative overflow-hidden text-left">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-2xl pointer-events-none" />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#212453] pb-4">
                    <div className="space-y-1">
                      <span className="p-1 px-2.5 rounded-full bg-indigo-500/10 border border-indigo-400/30 text-[#A699FF] text-[9.5px] font-mono font-black uppercase tracking-wider">
                        72小时代码试运行与决策加速沙盒 (72H Sandbox Console)
                      </span>
                      <h4 className="text-base font-black text-white flex items-center gap-1.5 mt-1">
                        <Bot size={16} className="text-emerald-400" />
                        <span>项目仿真编译与链上状态演进器</span>
                      </h4>
                    </div>

                    <div className="bg-[#05060E] border border-[#1B1E38] p-2.5 px-4 rounded-xl flex items-center gap-3 shrink-0">
                      <div className="text-left">
                        <span className="text-[9px] text-gray-500 font-mono block">ELAPSED TIME</span>
                        <span className="font-mono text-lg font-black text-white">{currentHour}/72 <span className="text-xs text-gray-400">Hours</span></span>
                      </div>
                      <div className="w-[1px] h-8 bg-slate-800" />
                      <div className="text-left font-mono">
                        <span className="text-[9px] text-gray-500 block">SIMULATED PROFIT</span>
                        <span className="text-sm font-black text-emerald-400">+{simulatedProfit.toFixed(2)} TON</span>
                      </div>
                    </div>
                  </div>

                  {/* Hour Indicator Progress Timeline */}
                  <div className="py-4 select-none">
                    <div className="flex justify-between items-center text-[10px] text-gray-400 mb-2 font-mono">
                      <span>0H (编译/AST检查)</span>
                      <span>24H (沙盒侧链部署)</span>
                      <span>48H (自治算力审计)</span>
                      <span>72H (解锁自动派发)</span>
                    </div>

                    <div className="w-full h-2.5 bg-[#050711] rounded-full overflow-hidden border border-[#1A1F3B] p-0.5 relative">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${(currentHour / 72) * 100}%` }}
                      />
                      {/* Interval markers */}
                      <span className="absolute left-[33.3%] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-800" />
                      <span className="absolute left-[66.6%] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-sky-800" />
                    </div>
                  </div>

                  {/* Acceleration controllers */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleFastForward(12)}
                      disabled={currentHour >= 72}
                      className="py-1.5 px-3 bg-[#111326] hover:bg-[#1C1F3F] border border-[#212550] text-[#A699FF] hover:text-white rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      🏃‍♂️ 加速 12 小时 (+12H)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFastForward(24)}
                      disabled={currentHour >= 72}
                      className="py-1.5 px-3 bg-[#111326] hover:bg-[#1C1F3F] border border-[#212550] text-[#A699FF] hover:text-white rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      🚀 加速 24 小时 (+24H)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFastForward(72)}
                      disabled={currentHour >= 72}
                      className="py-1.5 px-3 bg-indigo-505/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 rounded-lg text-[10.5px] font-bold border border-indigo-505/20 transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40"
                    >
                      ⚡ 一键完成 72H 循环
                    </button>
                    <button
                      type="button"
                      onClick={handleResetSandbox}
                      className="py-1.5 px-3 bg-red-950/20 hover:bg-red-950/40 text-red-400 hover:text-red-300 rounded-lg text-[10.5px] font-bold border border-red-950/30 transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      🔄 状态完全重置 (Reset)
                    </button>
                  </div>
                </div>

                {/* Virtual Telemetry Terminal Logs window */}
                <div className="space-y-2 text-left">
                  <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span>实时沙箱审计日志流 (EMULATED TELEMETRY LOGSTREAM)</span>
                    </span>
                    <span>Node: SG_W3_Validator_7</span>
                  </div>

                  <div className="bg-[#05060B] border border-[#191C3E] rounded-2xl p-4 h-60 overflow-y-auto font-mono text-[10.5px] leading-relaxed space-y-2.5 scrollbar-thin scroll-smooth select-text">
                    {sandboxLogs.map((log, index) => {
                      let colorClass = 'text-gray-300';
                      if (log.type === 'success') colorClass = 'text-emerald-400 font-semibold';
                      if (log.type === 'warn') colorClass = 'text-amber-400 font-semibold';
                      if (log.type === 'system') colorClass = 'text-purple-400 font-black';
                      if (log.type === 'info') colorClass = 'text-sky-300';

                      return (
                        <div key={index} className="flex gap-2 items-start hover:bg-white/5 p-1 rounded-md transition duration-75">
                          <span className="text-gray-600 shrink-0 select-none">[{log.time}]</span>
                          <span className={colorClass}>{log.message}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Simulated revenue and layout stats */}
                <div className="bg-[#0B0C18]/60 p-4 border border-[#1E2145] rounded-xl text-left text-xs leading-relaxed text-gray-400">
                  💡 <strong>提示:</strong> 该测试沙盘基于 72H 自动公募规则，当您快进至特定小时后，系统将自动验证和拨付相对应的众筹阶段。触发的里程碑可在 <strong>“Fund”</strong> 标签页实时核实，其产生的分红与收益也将在您的 <strong>“我的持仓控制面板” (Portfolio)</strong> 自动汇总。
                </div>
              </div>
            )}

            {/* 4. Discussion Tab */}
            {activeTab === 'discussion' && (
              <div className="space-y-5 animate-in fade-in duration-100">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider block border-b border-[#1A1F3F] pb-2">开发者与持有人共识论坛</h3>

                {/* Comment Form Submit block */}
                <form onSubmit={handlePostComment} className="space-y-3">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] text-gray-500 font-mono tracking-wider block">发表你的观点或提问</label>
                    <textarea
                      placeholder={isConnected ? "请发表理性言论，向开发者提出技术或多签治理疑问..." : "请先连接钱包授权后参与发帖研讨..."}
                      disabled={!isConnected}
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      rows={3}
                      className="w-full bg-[#121429] border border-[#21254F] focus:border-[#635BFF] p-3 text-xs text-gray-200 rounded-xl outline-none transition resize-none"
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    {commentSuccess ? (
                      <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1 animate-in fade-in">
                        <ShieldCheck size={12} />
                        <span>观点广播成功！正在全分布式节点中同步...</span>
                      </span>
                    ) : (
                      <span className="text-[9.5px] text-gray-500">发言需要遵守 TON 测试沙盒协议。</span>
                    )}

                    <button
                      type="submit"
                      disabled={!isConnected || !newCommentText.trim()}
                      className="px-4 py-2 bg-[#635BFF] hover:bg-[#5048E5] text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Send size={11} />
                      <span>发布评论</span>
                    </button>
                  </div>
                </form>

                {/* Comments Stream feed */}
                <div className="space-y-4 pt-4 border-t border-[#1C1F3F]/60">
                  {(project.comments || []).length === 0 ? (
                    <p className="text-gray-500 text-xs text-center py-6 block">目前尚无探讨观点，快连接钱包来抢占 SF 吧！</p>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
                      {(project.comments || []).map((comm) => (
                        <div key={comm.id} className="bg-[#121429] p-3 rounded-xl border border-[#212450] space-y-1 text-left">
                          <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono">
                            <span className="font-bold text-[#8680E5]">@{comm.author}</span>
                            <span>{new Date(comm.timestamp).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans">{comm.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Unified Lifecycle Emission and Capital Engine */}
        <div className="lg:col-span-4">
          <LifecycleEmissionCard
            project={project}
            profile={profile}
            isConnected={isConnected}
            connectWallet={connectWallet}
            updateProfile={updateProfile}
            addFunds={addFunds}
            investInProject={investInProject}
          />
        </div>
      </div>

      {/* Floating Simulation Stage Jumper */}
      {activeTab === 'proof' && (
        <div className="fixed bottom-6 right-6 z-50 group flex flex-col items-end gap-2">
          <div className="hidden group-hover:flex flex-col gap-1.5 bg-[#090A14]/95 border border-[#23275A] p-2.5 rounded-2xl shadow-2xl animate-in slide-in-from-bottom duration-150 w-44">
            <span className="text-[9px] font-mono font-black text-indigo-400 px-1 uppercase tracking-widest block border-b border-slate-800/60 pb-1 mb-1 text-center">Stage Jumper</span>
            {[
              { hour: 0, label: "0H - Init AST Check" },
              { hour: 24, label: "24H - Deploy Sandbox" },
              { hour: 48, label: "48H - Audits Scan" },
              { hour: 72, label: "72H - Release Fund" }
            ].map((stg) => (
              <button
                key={stg.hour}
                type="button"
                onClick={() => {
                  if (stg.hour > currentHour) {
                    handleFastForward(stg.hour - currentHour);
                  } else if (stg.hour < currentHour) {
                    // Backtrack hour
                    setCurrentHour(stg.hour);
                    setSimulatedProfit(Number((stg.hour * 0.15).toFixed(2)));
                    setSandboxLogs(prev => [
                      ...prev,
                      { time: "SYSTEM", message: `↩️ Rollback simulation stage to Hour ${stg.hour}.`, type: 'system' }
                    ]);
                  }
                }}
                className={`w-full px-2.5 py-1 text-left rounded-lg text-[10px] font-mono font-bold transition flex justify-between items-center ${
                  currentHour === stg.hour 
                    ? 'bg-[#635BFF] text-white font-black' 
                    : 'text-gray-400 bg-[#121429] hover:bg-[#635BFF]/15 hover:text-white'
                }`}
              >
                <span>{stg.label}</span>
                <span>{currentHour === stg.hour ? '●' : ''}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#635BFF] to-[#8F7BFF] hover:scale-105 hover:from-[#5048E5] hover:to-[#837BFF] text-white shadow-2xl shadow-[#635BFF]/30 flex items-center justify-center transition-all border border-[#837BFF]/40 active:scale-95 cursor-pointer font-bold relative"
            title="Jump simulation stages"
          >
            <Sparkles size={18} className="text-amber-300 animate-pulse" />
          </button>
        </div>
      )}
    </div>
  );
}
