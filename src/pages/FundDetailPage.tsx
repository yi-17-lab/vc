import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Coins, Heart, FileCheck, ArrowLeft, Send, CheckCircle, Shield, Award, Calendar, AlertCircle, Users, Zap, Sparkles, Gift } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { useFundStore } from '../store/fundStore';
import { useAgentStore } from '../store/agentStore';

export default function FundDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isConnected, profile, connectWallet, addFunds, updateProfile } = useUserStore();
  const { getProjectById, investInProject } = useFundStore();
  const { getAgentById } = useAgentStore();

  const [investAmount, setInvestAmount] = useState<string>('20');
  const [success, setSuccess] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [investmentMode, setInvestmentMode] = useState<'solo' | 'team'>('solo');
  const [trialClaimedNotice, setTrialClaimedNotice] = useState<string>('');

  // Unified Interactive Swap Terminal State (for concluded projects)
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

  const project = getProjectById(id || '');

  const localInventory = getLocalInventory();
  const tokenBalance = project ? (localInventory[project.id] || 0) : 0;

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

  if (!project) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle size={32} className="text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-white">404 - 认筹项目不存在</h2>
        <Link to="/fund" className="text-xs text-[#635BFF] hover:underline font-semibold">
          &larr; 返回众筹市场
        </Link>
      </div>
    );
  }

  const agent = getAgentById(project.agentId);
  const isFinished = project.status === 'success';

  const handleWalletFallback = () => {
    const randomHex = Math.random().toString(16).substring(2, 10);
    const mockAddress = `EQA7_v1b3C0d3R_${randomHex}_tOnKeEpeR`;
    connectWallet(mockAddress);
  };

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

    // Bypass minInvestment constraint only under Team Spark Mode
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

    // Trigger state change
    const isInvested = investInProject(project.id, amount, profile.walletAddress);
    if (isInvested) {
      // Deduct from profile balance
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

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 text-left select-none">
      {/* Back button */}
      <div>
        <Link to="/fund" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white font-semibold transition">
          <ArrowLeft size={13} />
          <span>返回众筹项目列表</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Campaign descriptions */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#0C0E1D] border border-[#1A1E3C] p-6 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1A1D39]">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#635BFF] to-sky-400 p-0.5">
                  <div className="w-full h-full bg-[#080913] rounded-[10px] flex items-center justify-center overflow-hidden">
                    <img 
                      src={agent?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${project.agentName}`} 
                      alt={project.agentName} 
                      className="w-10 h-10 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-white tracking-tight">{project.agentName}</h2>
                    <span className="text-xs bg-[#635BFF]/10 text-[#8B83FF] px-2 rounded font-mono font-black">${project.agentTicker}</span>
                  </div>
                  <span className="text-xs text-[#635BFF] font-mono font-bold">Category: {agent?.category || 'Trading'}</span>
                </div>
              </div>

              <div>
                <span className={`text-[11px] font-mono px-3 py-1.5 rounded-full border ${
                  project.status === 'active' ? 'bg-amber-955/20 border-amber-800/40 text-amber-400' : 'bg-emerald-900/30 border-emerald-800/40 text-emerald-400'
                }`}>
                  {project.status === 'active' ? 'ACTIVE SEED ROUND' : 'ROUND CONCLUDED SUCCESS'}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-gray-200 tracking-tight">{project.title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">{project.description}</p>
            </div>

            {/* Code security audit tag */}
            <div className="p-4 bg-[#0A0D16] border border-[#1E2140] rounded-xl flex items-start gap-3">
              <Shield size={18} className="text-sky-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1">
                  <span>代码库安全性审计报告已生成</span>
                  <span className="bg-sky-950 text-sky-400 text-[9px] px-1.5 py-0.3 rounded font-mono font-bold">SEC PASS</span>
                </h4>
                <p className="text-[10px] text-gray-500 font-medium leading-relaxed">
                  本产品所属的代码文件（托管于 {agent?.githubUrl || 'Github 仓库'}）已由 CodeVibe 虚拟机审计核心完成了静态检查、防重放攻击签名扫描、Gas 高阶性能预测。静态安全性：高度合规（Secure 95/100）。
                </p>
              </div>
            </div>

            {/* Creator Assurance Mode Badge and Details */}
            <div className="p-4 bg-[#0A0D16] border border-[#1E2140] rounded-xl space-y-3 text-left">
              <div className="flex items-center justify-between border-b border-[#212440] pb-2">
                <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                  <Award size={14} className="text-yellow-500" />
                  <span>开发者保障机制 (Creator Assurance)</span>
                </h4>
                <span className={`p-1 px-2.5 rounded font-mono text-[9px] font-black uppercase ${
                  project.assuranceMode === 'staked' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                }`}>
                  {project.assuranceMode === 'staked' ? 'Staked 开发者保底' : 'Unstaked 自由退还'}
                </span>
              </div>
              <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans">
                {project.assuranceMode === 'staked' ? (
                  <span>
                    🛡️ <strong>安全保障锁定：</strong> 该项目开发者已质押 <strong className="text-white">10k $VC</strong> 做底仓，若里程碑验证失败、开发停摆跑路，系统将扣罚质押金原路赔付认筹投资人。平台仅收取 <strong className="text-white">5%</strong> 商业提成金。
                  </span>
                ) : (
                  <span>
                    ⚠️ <strong>高风险提示：</strong> 此项目处于 Unstaked 自由释放模式，未抵押 $VC 实盘款。发生意外时无法由底座保底。平台将在此模式下抽取 <strong className="text-white">15%</strong> 服务提成金。
                  </span>
                )}
              </p>
            </div>

            {/* MileStone Gradual Release Details */}
            <div className="p-4 bg-[#0A0D16] border border-[#1E2140] rounded-xl space-y-4 text-left">
              <div className="flex items-center justify-between border-b border-[#212440] pb-2">
                <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#635BFF]" />
                  <span>星火渐进式里程碑释放进度 (Milestone Gradual Release)</span>
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">多签独立卫士联合执行监督</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-left">
                {[
                  {
                    step: "① 自动化启动",
                    condition: "静态合规审计通过",
                    pct: "20% 资金释放",
                    desc: "已审核静态 AST、安全网关接入。",
                    status: "completed"
                  },
                  {
                    step: "② 主网试跑测试",
                    condition: "主网上线获真实试用",
                    pct: "30% 资金释放",
                    desc: "获取第一批真实用户试跑与交易做单。",
                    status: (project.milestones && project.milestones[1]?.status) || "ongoing"
                  },
                  {
                    step: "③ 用户增长挑战",
                    condition: "指定留存率或季度水分",
                    pct: "30% 资金释放",
                    desc: "实现指标留存率，由卫士核数多签解锁。",
                    status: (project.milestones && project.milestones[2]?.status) || "pending"
                  },
                  {
                    step: "④ 完全商业化",
                    condition: "二级发行并进入清算池",
                    pct: "20% 尾款核销",
                    desc: "完全进入代币二级 Launchpad 自动清算。",
                    status: (project.milestones && project.milestones[3]?.status) || "pending"
                  }
                ].map((ms, index) => (
                  <div 
                    key={index} 
                    className={`p-3 rounded-xl border flex flex-col justify-between space-y-2 ${
                      ms.status === 'completed' 
                        ? 'bg-emerald-950/10 border-emerald-900/30' 
                        : ms.status === 'ongoing'
                        ? 'bg-sky-950/10 border-sky-900/40'
                        : 'bg-slate-900/20 border-slate-850'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-black text-white">{ms.step}</span>
                        <span className={`w-2 h-2 rounded-full ${
                          ms.status === 'completed' ? 'bg-emerald-400' : ms.status === 'ongoing' ? 'bg-sky-400 animate-pulse' : 'bg-gray-650'
                        }`} />
                      </div>
                      <span className="text-[10px] text-[#8B83FF] font-mono font-bold block mt-1">{ms.pct}</span>
                      <p className="text-[10px] text-gray-400 leading-relaxed font-sans mt-1.5">{ms.desc}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-850 text-[9.5px] font-mono flex items-center justify-between">
                      <span className="text-gray-500">验证条件:</span>
                      <span className="text-gray-300 truncate max-w-[55%]">{ms.condition}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Investor Protection Notice */}
              <div className="bg-[#121422] p-3 rounded-xl border border-[#21233F] text-[10px] text-gray-500 leading-normal flex items-start gap-1.5 mt-2">
                <AlertCircle size={13} className="text-sky-400 shrink-0 mt-0.5" />
                <span>
                  <strong>投资人防割保障：</strong> 资金全部锁定于多签卫士验证金库中。一旦开发停滞或审核不通过，持币投资人将拥有链上提案权，可在仪表盘发起全额申请，按照未消耗比例返还 TON 代币，彻底规避传统众筹被动跑路风险。
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-[#121323] p-3 rounded-xl border border-[#21233D] text-left">
                <span className="text-[10px] text-gray-500 font-mono block">结算合约与冷池地址</span>
                <span className="text-[10px] text-gray-300 font-mono truncate block select-all mt-1 bg-[#090A13] p-1.5 rounded">
                  {agent?.walletAddress || 'EQD4_agEnT_cOnTraCt_tOnKe_888'}
                </span>
              </div>
              <div className="bg-[#121323] p-3 rounded-xl border border-[#21233D] text-left">
                <span className="text-[10px] text-gray-500 font-mono block">分红分成结构</span>
                <span className="text-xs text-gray-300 block truncate mt-1">
                  {agent?.revenueModel || '100% 按代发金库比例分红'}
                </span>
              </div>
            </div>
          </div>

          {/* Real-time investment Ledger Transactions */}
          <div className="bg-[#0C0E1D] border border-[#1A1D37] p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-bold text-gray-200 tracking-tight flex items-center gap-2">
              <Coins size={15} className="text-[#8B83FF]" />
              <span>本期公募资金链上认缴明细</span>
            </h3>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {project.backers && project.backers.length > 0 ? (
                project.backers.map((backer, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-2 px-3 bg-[#111326] border border-[#1A1D37] rounded-xl font-mono">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-gray-400">{backer.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#00B981] font-bold font-mono">+{backer.amount} TON</span>
                      <span className="text-gray-600 text-[10px]">{new Date(backer.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-gray-600 text-xs text-center py-6 font-sans">
                  暂无历史链上认缴记录。邀请支持者并抢先完成本轮融资！
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Back Actions / Lifecycle Emission card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#05060D] border border-[#16192E] p-7 rounded-3xl space-y-6 shadow-2xl relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#635BFF]/5 rounded-full blur-[65px] pointer-events-none select-none" />

            {/* Lifecycle Emission module Title header */}
            <div className="space-y-1 pb-4 border-b border-[#14172B]">
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                <Coins size={14} className="text-[#8B83FF]" />
                <span>Lifecycle Emission 代币生命周期</span>
              </h3>
              <p className="text-[10px] text-gray-500 font-sans leading-normal">
                早期联合众筹本金汇聚与代币创世释放架构
              </p>
            </div>

            {/* Phase 1: Seed Crowdfunding progress indicator */}
            <div className="bg-[#0E1020]/50 p-4 border border-[#171A30] rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[9.5px] bg-[#8B83FF]/10 text-[#8B83FF] px-2 py-0.5 rounded font-mono font-bold tracking-wider">PHASE 1: SEED FUNDING</span>
                <span className="text-[9.5px] text-gray-500 font-mono">1 TON = {Math.floor(1 / project.tokenPrice)} ${project.agentTicker}</span>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[9.5px] text-gray-500 font-mono block">RAISED PORTION</span>
                    <h4 className="text-2xl font-black text-white tracking-wider font-mono">
                      {project.raisedAmount} <span className="text-xs text-gray-400 font-normal">TON</span>
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[9.5px] text-gray-500 font-mono block">ROUND TARGET</span>
                    <span className="text-xs text-[#8B83FF] font-mono font-bold">{project.goalAmount} TON</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#121424] h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-[#635BFF] to-[#00B981] h-full rounded-full transition-all duration-300"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                  <span>{project.progress}% 已筹满已上链</span>
                  <span>{project.investorCount} Backers</span>
                </div>
              </div>
            </div>

            {/* Post-Funding Tokenomics Allocation Blueprint Card */}
            <div className="bg-[#0E1020]/50 p-4 border border-[#171A30] rounded-2xl space-y-3">
              <span className="text-[10px] text-gray-400 font-mono tracking-wider block uppercase font-bold">Post-Funding Model / 代币筹后分配蓝图</span>
              
              {/* Colorful stacked segmented bar representing distribution */}
              <div className="w-full h-3 rounded-md overflow-hidden flex">
                <div className="bg-[#635BFF] h-full" style={{ width: '50%' }} title="投资者配售 TGE Return" />
                <div className="bg-[#00B981] h-full" style={{ width: '25%' }} title="AMM流动底仓 Liquidity Pool" />
                <div className="bg-[#06B6D4] h-full" style={{ width: '25%' }} title="Milestone 锁定质押金 Pool" />
              </div>

              {/* Legend stats */}
              <div className="grid grid-cols-3 gap-2 text-[8.5px] font-sans">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF]" />
                  <div className="leading-tight">
                    <span className="text-gray-200 block font-bold">50% Investors</span>
                    <span className="text-gray-500 text-[8px]">TGE 释放 100%</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00B981]" />
                  <div className="leading-tight">
                    <span className="text-gray-200 block font-bold">25% AMM Liquidity</span>
                    <span className="text-gray-500 text-[8px]">AMM 链上锁定</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#06B6D4]" />
                  <div className="leading-tight">
                    <span className="text-gray-200 block font-bold">25% Locked Reserves</span>
                    <span className="text-gray-500 text-[8px]">星火里程碑解锁</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Panel Integration */}
            {isFinished ? (
              /* ACTIVE SECONDARY SWAP DECK - LAUNCHPAD MERGED RIGHT HERE IN CROWDFUNDING ! */
              <div className="space-y-4 border-t border-[#14172B] pt-4.5">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-[10.5px] text-[#00B981] font-mono tracking-wide uppercase flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#00B981] animate-pulse" />
                    <span>AMM Secondary SWAP ACTIVE (已上市)</span>
                  </span>
                  <span className="text-[9.5px] text-gray-400 font-mono">1 ${project.agentTicker} = {project.tokenPrice} TON</span>
                </div>

                <div className="bg-[#121424] p-1 rounded-xl border border-[#232746] grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => { setSwapType('buy'); setSwapErrText(''); setSwapSuccess(false); }}
                    className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      swapType === 'buy' ? 'bg-[#1C1A3F] text-white shadow-sm border border-[#635BFF]/35' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    买入 (BUY)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSwapType('sell'); setSwapErrText(''); setSwapSuccess(false); }}
                    className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      swapType === 'sell' ? 'bg-[#0E1B16] text-[#00B981] shadow-sm border border-[#00B981]/35' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    卖出 (SELL)
                  </button>
                </div>

                {swapSuccess ? (
                  <div className="p-4 bg-[#0A1D20]/45 border border-[#143E30] text-[#00B981] rounded-2xl space-y-3 text-center animate-in zoom-in-95">
                    <CheckCircle className="mx-auto" size={24} />
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-white">交易广播成功 / Transaction Broadcast Finished</h4>
                      <p className="text-[10px] text-gray-405 leading-relaxed font-sans">
                        {swapSuccessMsg}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSwapSuccess(false)}
                      className="w-full py-1.5 bg-[#121528] hover:bg-[#1C203E] text-white rounded-lg text-xs transition font-semibold font-sans cursor-pointer"
                    >
                      再次交易
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSwap} className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono">
                        <span>输入交易本金</span>
                        <span className="text-gray-400">当前持仓: {tokenBalance.toFixed(2)} ${project.agentTicker}</span>
                      </div>
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="交易数额"
                          value={swapAmount}
                          onChange={(e) => setSwapAmount(e.target.value)}
                          className="w-full bg-[#0E1020] border border-[#1C1F38] focus:border-[#635BFF] text-white font-mono text-xs rounded-xl px-3.5 pl-4 pr-16 py-3 outline-none transition"
                        />
                        <span className="absolute right-3.5 top-3.5 text-[10px] text-gray-404 font-mono font-bold">
                          {swapType === 'buy' ? 'TON' : project.agentTicker}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[9.5px] text-gray-500 font-mono">
                        <span>预估滑点: &lt;0.5% (自适应滑点)</span>
                        {swapType === 'buy' ? (
                          <span>预估获得: {Number(swapAmount) > 0 ? (Number(swapAmount) / project.tokenPrice).toFixed(2) : 0} ${project.agentTicker}</span>
                        ) : (
                          <span>预估获得: {Number(swapAmount) > 0 ? (Number(swapAmount) * project.tokenPrice).toFixed(2) : 0} TON</span>
                        )}
                      </div>
                    </div>

                    {swapErrText && (
                      <div className="p-3 bg-rose-955/20 border border-rose-900/35 text-rose-300 rounded-xl text-[10px] font-sans leading-relaxed text-left">
                        ⚠️ {swapErrText}
                      </div>
                    )}

                    <button
                      type="submit"
                      className={`w-full py-3 text-xs font-bold rounded-2xl transition-all shadow-lg cursor-pointer flex items-center justify-center gap-1.5 ${
                        swapType === 'buy' 
                          ? 'bg-[#635BFF] hover:bg-[#5048E5] text-white shadow-[#635BFF]/15' 
                          : 'bg-[#00B981] hover:bg-[#059669] text-[#07080E] shadow-[#00B981]/15'
                      }`}
                    >
                      <Send size={11} />
                      <span>{swapType === 'buy' ? '即刻买入该代币 (Swap BUY)' : '即刻卖出该代币 (Swap SELL)'}</span>
                    </button>
                  </form>
                )}
              </div>
            ) : success ? (
              <div className="space-y-4 text-center py-4 bg-[#0A1D20]/40 border border-[#193F40] p-4 rounded-xl animate-in zoom-in-95">
                <CheckCircle size={28} className="text-[#3FCF8E] mx-auto animate-bounce" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">恭喜！投资认缴成功</h4>
                  <p className="text-[10.5px] text-gray-400 font-sans leading-relaxed">
                    你的 {investAmount} TON 认缴份额已通过虚拟安全网关发送上链！资金已更新，本期众筹份额相应提升。
                  </p>
                </div>
                <button
                  onClick={() => setSuccess(false)}
                  className="w-full py-1.5 bg-[#1C203E] hover:bg-[#252A56] text-white rounded-lg text-xs transition font-semibold cursor-pointer"
                >
                  继续认缴
                </button>
              </div>
            ) : (
              <form onSubmit={handleInvest} className="space-y-4 text-left font-sans border-t border-[#14172B] pt-4.5">
                {/* Colin Huang Social Group Fission Selector */}
                <div className="space-y-1.5 p-3.5 bg-[#0E1020]/45 border border-[#171A30] rounded-2xl text-left">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-900/60">
                    <span className="text-[10px] font-mono font-black text-[#A699FF] uppercase flex items-center gap-1">
                      <Users size={12} className="text-indigo-400" />
                      <span>信托拼购联合体 (Syndicated Shared-Cap)</span>
                    </span>
                    <span className="text-[8.5px] bg-[#635BFF]/20 text-[#8B83FF] font-black px-1.5 rounded tracking-wider uppercase">Shared-Cap</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setInvestmentMode('solo');
                        setInvestAmount(project.minInvestment.toString());
                      }}
                      className={`p-2 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center border cursor-pointer ${
                        investmentMode === 'solo' 
                          ? 'bg-[#1C1A3F] border-[#635BFF] text-white' 
                          : 'bg-[#0A0B14] border-transparent text-gray-500 hover:text-white'
                      }`}
                    >
                      <Zap size={11} className="text-amber-400" />
                      <span>独资承购 (Direct)</span>
                      <span className="text-[8.5px] font-mono text-gray-500 font-normal mt-0.5">起投 {project.minInvestment} TON</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInvestmentMode('team');
                        setInvestAmount('5');
                      }}
                      className={`p-2 rounded-lg text-xs font-bold transition flex flex-col items-center justify-center border cursor-pointer ${
                        investmentMode === 'team' 
                          ? 'bg-gradient-to-r from-emerald-950/40 to-indigo-950/40 border-[#00B981] text-emerald-400 shadow' 
                          : 'bg-[#0A0B14] border-transparent text-gray-500 hover:text-white'
                      }`}
                    >
                      <Users size={11} className="text-[#00B981]" />
                      <span>拼购联合分建 (Joint)</span>
                      <span className="text-[8px] font-normal text-sky-400 mt-0.5">降阶 5 TON 起配对</span>
                    </button>
                  </div>

                  {investmentMode === 'team' && (
                    <div className="bg-[#0D211B] border border-[#143E30] text-emerald-400 p-2.5 rounded-lg text-[9.5px] leading-relaxed mt-2 animate-in slide-in-from-top duration-150 select-text flex items-start gap-1">
                      <Sparkles size={12} className="shrink-0 text-emerald-400 mt-0.5" />
                      <span>
                        <strong>拼购联合分建规则：</strong> 主动触发并自动配对另外三名线上首信资助人。极轻量对折 5 TON 起购。
                      </span>
                    </div>
                  )}
                </div>

                {/* Colin Huang Free Trial Credit Claim Banner */}
                {!profile?.hasClaimedTrial && (
                  <div className="p-3 bg-gradient-to-r from-[#211E10] to-[#121429] border border-amber-500/20 rounded-xl space-y-1.5 text-left animate-in slide-in-from-top duration-150">
                    <div className="flex justify-between items-center">
                      <span className="text-[9.5px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1 pb-1">
                        <Gift size={12} className="text-amber-400 animate-pulse" />
                        <span>派发 5 TON 测试参与体验金</span>
                      </span>
                      <span className="text-[8px] bg-amber-500 text-black px-1 rounded font-mono font-black">
                        CREDIT DISPATCH
                      </span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        if (!isConnected) {
                          handleWalletFallback();
                           return;
                        }
                        addFunds(5, 0);
                        updateProfile({ hasClaimedTrial: true });
                        setTrialClaimedNotice('[SYSTEM CONFIRMED]: Limit token of 5 TON successfully deposited into your secure wallet. Balances refreshed.');
                        setInvestAmount('5');
                        setInvestmentMode('team');
                      }}
                      className="w-full py-1.5 bg-amber-500 hover:bg-amber-655 text-black text-[10px] font-black rounded-lg text-center transition cursor-pointer"
                    >
                      一键空投 5 TON
                    </button>
                  </div>
                )}

                {trialClaimedNotice && (
                  <div className="p-2.5 bg-emerald-950/20 border border-emerald-900/40 text-emerald-300 rounded-lg text-[9.5px] leading-relaxed animate-in zoom-in-95">
                    {trialClaimedNotice}
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="text-[10px] text-gray-500 font-mono tracking-wider block">ENTER INVESTMENT AMOUNT</span>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="认缴余额"
                      value={investAmount}
                      onChange={(e) => setInvestAmount(e.target.value)}
                      className="w-full bg-[#0E1020] border border-[#171A30] focus:border-[#635BFF] text-white font-mono text-sm rounded-xl px-3.5 pl-4 pr-16 py-2.5 outline-none transition"
                    />
                    <span className="absolute right-3.5 top-3 text-xs text-gray-405 font-mono font-bold">TON</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono">
                    <span>起投额: {investmentMode === 'team' ? '5' : project.minInvestment} TON</span>
                    {isConnected && profile ? (
                      <span className="text-[#8B83FF]">可用余额: {profile.balanceTON} TON</span>
                    ) : (
                      <span className="text-rose-450">钱包未连接</span>
                    )}
                  </div>
                </div>

                {errorText && (
                  <div className="p-2.5 bg-rose-955/20 border border-rose-900/35 text-rose-300 rounded-lg text-[10px] font-medium leading-relaxed flex items-start gap-1.5 animate-in shake duration-200 text-left">
                    <span className="text-rose-400 shrink-0 select-none">⚠️</span>
                    <span className="flex-1">{errorText}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-[#635BFF] hover:bg-[#5048E5] text-white text-xs font-bold rounded-xl shadow-lg shadow-[#635BFF]/15 active:scale-98 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Send size={12} />
                  <span>{isConnected ? '确认领投参股 (Confirm Capital Injection)' : '连接授权钱包参与拼团'}</span>
                </button>
              </form>
            )}

            <div className="space-y-2.5 text-[10px] text-gray-500 border-t border-[#14172B] pt-4 font-sans text-left leading-normal">
              <div className="flex items-start gap-1.5">
                <Award size={13} className="text-gray-600 shrink-0" />
                <span>兑购政策：众筹成功时，代币按 1 TON = {Math.floor(1 / project.tokenPrice)} ${project.agentTicker} 直接打回账户，众筹未达标本金自动多签退款。</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
