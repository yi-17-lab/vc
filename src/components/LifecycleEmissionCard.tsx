import React, { useState } from 'react';
import { Coins, Users, Award, ShieldCheck, Zap, Sparkles, HelpCircle } from 'lucide-react';

interface LifecycleEmissionCardProps {
  project: any;
  profile: any;
  isConnected: boolean;
  connectWallet: (addr: string) => void;
  updateProfile: (data: any) => void;
  addFunds: (amount: number) => void;
  investInProject: (id: string, amount: number, address: string) => boolean;
}

export default function LifecycleEmissionCard({
  project,
  profile,
  isConnected,
  connectWallet,
  updateProfile,
  addFunds,
  investInProject
}: LifecycleEmissionCardProps) {
  const isFinished = project.status === 'success';

  // State managers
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

  // Simulated remaining days
  const getRemainingDays = () => {
    const end = new Date(project.endTime).getTime();
    const diff = end - Date.now();
    if (diff <= 0) return 0;
    return Math.ceil(diff / (24 * 3600 * 1000));
  };
  const remDays = getRemainingDays();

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
  const tokenBalance = localInventory[project.id] || 0;

  const handleWalletFallback = () => {
    const randomHex = Math.random().toString(16).substring(2, 10);
    const mockAddress = `EQA7_v1b3C0d3R_${randomHex}_tOnKeEpeR`;
    connectWallet(mockAddress);
  };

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

      setSwapSuccessMsg(`Swap广播成功！消耗 ${val} TON，共兑配 ${boughtTokens} $${project.agentTicker}`);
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

      setSwapSuccessMsg(`Swap广播成功！卖出 ${val} $${project.agentTicker}，赎取 ${receivedTON} TON`);
      setSwapSuccess(true);
      setSwapAmount('10');
    }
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

    if (investmentMode !== 'team' && amount < project.minInvestment) {
      setErrorText(`认缴金额不能低于首创项目的起认额 ${project.minInvestment} TON`);
      return;
    }
    if (investmentMode === 'team' && amount < 5) {
      setErrorText('拼单团起股份不低于 5 TON。');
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

  return (
    <div className="bg-[#0A0C16] border border-[#171A30] rounded-3xl p-6 space-y-5 shadow-2xl relative select-none text-left">
      <div className="flex items-center justify-between border-b border-[#161D38] pb-3">
        <span className="text-[10px] font-mono text-gray-400 tracking-wider block font-bold uppercase">
          LIFECYCLE EMISSION MATRIX
        </span>
        <span className={`px-2 py-0.5 rounded text-[9px] font-mono ${
          isFinished 
            ? 'bg-purple-950/40 text-purple-400 border border-purple-900/40' 
            : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'
        }`}>
          {isFinished ? 'STAGE II swap' : 'STAGE I seed'}
        </span>
      </div>

      {/* Spreading dynamic layout */}
      <div className="space-y-4">
        {/* Core numbers display */}
        <div className="bg-[#121428]/45 border border-[#191D3C] p-4 rounded-2xl flex justify-between items-center">
          <div>
            <span className="text-[10px] text-gray-400 block font-sans">
              {isFinished ? '已众筹成功总额' : '已募集总额 / 目标金额'}
            </span>
            <span className="text-lg font-black font-mono text-sky-450 block mt-0.5">
              {project.raisedAmount.toLocaleString()} <span className="text-xs text-gray-500">TON</span>
            </span>
            <span className="text-[10px] text-gray-500 font-mono">
              目标: {project.goalAmount.toLocaleString()} TON
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-gray-400 block font-sans">
              {isFinished ? '二级交换单价' : '代币兑购价'}
            </span>
            <span className="bg-[#080916] border border-slate-800 text-white px-2 py-1 rounded-lg text-xs font-mono font-bold block mt-1">
              1 {project.agentTicker} = {project.tokenPrice} TON
            </span>
          </div>
        </div>

        {/* Progress Bar with rounded boundaries */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-gray-400">
            <span>认购热烈程度</span>
            <span>{project.progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#080916] rounded-full overflow-hidden p-px">
            <div 
              className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min(100, project.progress)}%` }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-gray-500 font-mono">
            <span>参投: {project.investorCount} 盟友</span>
            <span>{isFinished ? '募集圆满画句' : `剩余周期约: ${remDays} 天`}</span>
          </div>
        </div>

        {/* Post-funding token distribution model bar */}
        <div className="space-y-2 pt-2 border-t border-[#13162F]/80">
          <span className="text-[10px] text-gray-400 block font-sans">
            通胀释放 Lifecycle 排放配比分配模型
          </span>
          <div className="w-full h-4 bg-[#080916] rounded-md overflow-hidden flex text-[8.5px] font-mono font-bold border border-slate-800 select-none">
            <div className="h-full bg-emerald-500 text-black flex items-center justify-center font-black" style={{ width: '45%' }} title="早期注资 45%">
              45% 早期
            </div>
            <div className="h-full bg-[#635BFF] text-white flex items-center justify-center" style={{ width: '25%' }} title="AMM 二级流通 Swap 25%">
              25% Swap
            </div>
            <div className="h-full bg-sky-400 text-black flex items-center justify-center" style={{ width: '20%' }} title="开发者里程碑合规锁仓 20%">
              20% 自治
            </div>
            <div className="h-full bg-amber-500 text-black flex items-center justify-center font-black" style={{ width: '10%' }} title="拼购极客推广 10%">
              10% 推广
            </div>
          </div>
          
          {/* Legend indicators */}
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-0.5 text-[9.5px] text-gray-500 font-mono">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-sm bg-emerald-500 block" />
              <span>45% 早期认购额释放</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-sm bg-[#635BFF] block" />
              <span>25% AMM二次交换仓</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-sm bg-sky-400 block" />
              <span>20% 自治开发里程碑</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-sm bg-amber-500 block" />
              <span>10% 推荐拼购返还</span>
            </div>
          </div>
        </div>

        {/* Shiyuzhu + HuangZheng gamified engagement boards (Grouped compactly to reduce visual clutter) */}
        {!isFinished && (
          <div className="bg-[#10132B]/20 border border-indigo-950/50 rounded-2xl p-3.5 space-y-2 text-xs leading-normal">
            <div className="flex items-center gap-1.5 text-amber-400 font-mono text-[9px] font-semibold tracking-wider">
              <Award size={12} className="text-amber-400 animate-pulse" />
              <span>首投背书人特权加权通道已就绪</span>
            </div>
            <span className="text-[9.5px] text-gray-400 block leading-normal">
              首位认投盟友获得额外 <strong>+2% 专属 token 排放加权</strong>。当前首资用户: <strong className="text-sky-300 font-mono text-[8.5px]">EQA7_first_spark_user</strong>。
            </span>
            
            <div className="border-t border-dashed border-indigo-950/50 pt-1.5 flex justify-between items-center">
              <span className="text-sky-400 font-mono text-[9px] font-semibold flex items-center gap-1">
                <Users size={11} />
                <span>拼购返利合作进行中</span>
              </span>
              <span className="bg-sky-950/50 border border-sky-900/50 text-sky-300 text-[8.5px] font-bold px-1.5 py-0.2 rounded font-mono">
                Team Spark: 4
              </span>
            </div>
            <span className="text-[9px] text-gray-500 block leading-normal">
              当前拼单累积 35 TON。呼朋引伴拼投非起限股份，双方均解锁 1% 契约邀请分账特权。
            </span>
          </div>
        )}

        {/* Dynamic transaction / capital interaction section */}
        <div className="pt-4 border-t border-[#131630]">
          {!isFinished ? (
            /* PRE-FUNDED CAPITAL INPUT CORE */
            <form onSubmit={handleInvest} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase flex items-center gap-1">
                  <Zap size={13} className="text-emerald-400 animate-pulse" />
                  <span>注资认购终端</span>
                </span>
                <span className="text-[9px] text-[#A699FF] font-mono">
                  起认: {project.minInvestment} TON
                </span>
              </div>

              {/* Direct Solo vs Syndicated Joint choice tabs */}
              <div className="grid grid-cols-2 bg-[#05060F] p-1 rounded-xl border border-[#17192C]">
                <button
                  type="button"
                  onClick={() => setInvestmentMode('solo')}
                  className={`py-1 rounded-lg text-xs font-bold transition ${
                    investmentMode === 'solo' 
                      ? 'bg-[#1C1A3F] text-white border border-[#3C3A86]/30' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  直接独立认缴
                </button>
                <button
                  type="button"
                  onClick={() => setInvestmentMode('team')}
                  className={`py-1 rounded-lg text-xs font-bold transition flex items-center justify-center gap-0.5 ${
                    investmentMode === 'team' 
                      ? 'bg-[#1C1A3F] text-white border border-[#3C3A86]/30' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Users size={12} className="text-sky-400 shrink-0" />
                  <span>极客拼单团</span>
                </button>
              </div>

              {/* Input block */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-gray-500">
                  <span>认投数额</span>
                  <span>钱包: {profile?.balanceTON || 0} TON</span>
                </div>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    value={investAmount}
                    onChange={(e) => setInvestAmount(e.target.value)}
                    placeholder={`最少数额 ${investmentMode === 'solo' ? project.minInvestment : '5'}`}
                    className="w-full bg-[#121429] border border-[#21254F] focus:border-[#635BFF] py-2 px-3 pr-12 text-xs text-white rounded-xl outline-none font-mono"
                  />
                  <span className="absolute right-3.5 text-[10px] font-black text-gray-400 font-mono">TON</span>
                </div>
              </div>

              {/* Gifting / sandbox fallback trigger */}
              <div className="bg-[#181110]/30 border border-amber-950/20 p-2.5 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-amber-400 font-bold text-[10px]">没有测试币？一键首投体验金</span>
                  <button
                    type="button"
                    onClick={() => {
                      addFunds(15);
                      setTrialClaimedNotice('✨ 15 TON 首投体验金已瞬发至您的钱包账户!');
                      setTimeout(() => setTrialClaimedNotice(''), 3500);
                    }}
                    className="px-1.5 py-0.5 bg-amber-500/10 hover:bg-amber-500/20 text-[#D29E2E] rounded text-[9px] font-bold border border-amber-500/15"
                  >
                    发放
                  </button>
                </div>
                <p className="text-[9.5px] text-gray-500 leading-relaxed">
                  一击即可向您瞬移 <strong>15 TON</strong> 体验金，帮您轻松驾驭全部功能。
                </p>
                {trialClaimedNotice && (
                  <p className="text-emerald-400 font-bold block mt-1 animate-in slide-in-from-bottom-2 duration-100 text-[9.5px]">{trialClaimedNotice}</p>
                )}
              </div>

              {errorText && (
                <div className="text-[10px] bg-red-950/15 text-red-400 border border-red-950/30 p-2.5 rounded-xl leading-relaxed">
                  ⚠️ {errorText}
                </div>
              )}

              {success && (
                <div className="text-[10px] bg-emerald-950/25 text-emerald-400 border border-emerald-950/40 p-3 rounded-xl space-y-1 leading-normal">
                  <p className="font-bold">🎉 注资广播成功！代币额配锁入金库</p>
                  <p className="text-[9px] text-gray-450 leading-relaxed">
                    此笔种子众筹款已交由冷金库监管。代币份额同步计入您的 **“持仓首面板” (Portfolio)** 里。
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-[#10B981] hover:bg-[#059669] text-black font-extrabold text-xs rounded-xl shadow-lg shadow-[#10B981]/10 active:scale-97 transition text-center cursor-pointer border border-[#34D399]/15"
              >
                确认注入本金 & 二级契约打款
              </button>
            </form>
          ) : (
            /* SECONDARY AMM SWAP EXCHANGE TERMINAL */
            <form onSubmit={handleSwap} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-white flex items-center gap-1">
                  <Sparkles size={13} className="text-sky-400 animate-pulse" />
                  <span>二级 Swap 开放式交易</span>
                </span>
                <span className="bg-sky-950/50 border border-sky-900/50 text-sky-400 text-[8.5px] font-bold px-1 rounded font-mono">
                  AMM Swap ON
                </span>
              </div>

              {/* Swapping toggle tabs */}
              <div className="grid grid-cols-2 bg-[#05060F] p-1 rounded-xl border border-[#17192C]">
                <button
                  type="button"
                  onClick={() => {
                    setSwapType('buy');
                    setSwapErrText('');
                  }}
                  className={`py-1 rounded-lg text-xs font-bold transition ${
                    swapType === 'buy' 
                      ? 'bg-[#1C1A3F] text-white border border-[#3C3A86]/30' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Swap 买入 ({project.agentTicker})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwapType('sell');
                    setSwapErrText('');
                  }}
                  className={`py-1 rounded-lg text-xs font-bold transition ${
                    swapType === 'sell' 
                      ? 'bg-[#1C1A3F] text-white border border-[#3C3A86]/30' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Swap 卖出 ({project.agentTicker})
                </button>
              </div>

              {/* Exchange Input values block */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono">
                    <span>{swapType === 'buy' ? '投币数量(PAY)' : '赎回数量(SELL)'}</span>
                    <span className="truncate max-w-[150px]">
                      余额: {swapType === 'buy' ? `${profile?.balanceTON || 0} TON` : `${Number(tokenBalance).toFixed(2)} $${project.agentTicker}`}
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type="number"
                      value={swapAmount}
                      onChange={(e) => setSwapAmount(e.target.value)}
                      placeholder="指定数额..."
                      className="w-full bg-[#121429] border border-[#21254F] focus:border-[#635BFF] py-2 px-3 pr-16 text-xs text-white rounded-xl outline-none font-mono"
                    />
                    <span className="absolute right-3.5 text-[9.5px] font-bold text-gray-400 font-mono">
                      {swapType === 'buy' ? 'TON' : project.agentTicker}
                    </span>
                  </div>
                </div>

                {/* Estimate output pricing card */}
                <div className="bg-[#080916] p-2 rounded-xl text-[10px] text-gray-400 flex justify-between items-center border border-slate-900 font-mono">
                  <span>估算兑得数额:</span>
                  <span className="text-white font-bold">
                    {swapType === 'buy' 
                      ? `${(Number(swapAmount) / project.tokenPrice || 0).toFixed(2)} $${project.agentTicker}` 
                      : `${(Number(swapAmount) * project.tokenPrice || 0).toFixed(2)} TON`}
                  </span>
                </div>
              </div>

              {swapErrText && (
                <div className="text-[10px] bg-red-950/15 text-red-400 border border-red-950/30 p-2.5 rounded-xl leading-relaxed">
                  ⚠️ {swapErrText}
                </div>
              )}

              {swapSuccess && (
                <div className="text-[10.5px] bg-emerald-950/25 text-emerald-400 border border-emerald-950/40 p-3 rounded-xl space-y-1 leading-normal">
                  <p className="font-bold">🎉 二级 Swap 交换广播成功！</p>
                  <p className="text-[9.5px] text-gray-400 leading-normal">
                    {swapSuccessMsg}。已经由链上滑点合约锁定广播，并立即更新了您的 **“持仓面板” (Portfolio)**。
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-[#635BFF] hover:bg-[#5048E5] text-white font-extrabold text-xs rounded-xl shadow-lg shadow-[#635BFF]/10 active:scale-97 transition text-center cursor-pointer border border-[#837BFF]/20 font-sans"
              >
                确认提交智能 Swapping 兑购
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
