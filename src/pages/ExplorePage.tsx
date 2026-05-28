import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Search, Compass, MessageSquare, ArrowUp, Star, Filter, Sparkles, Flame, Clock, Award, 
  TrendingUp, Cpu, Bot, Share2, BarChart4, LineChart, MessageCircle, Shield, Globe, 
  Palette, Coins, Terminal, Check, X, Heart, Info, Users, Zap 
} from 'lucide-react';
import { useFundStore } from '../store/fundStore';
import { useUserStore } from '../store/userStore';

export default function ExplorePage() {
  const navigate = useNavigate();
  const { isConnected, connectWallet } = useUserStore();
  const { projects, upvoteProject } = useFundStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [sortBy, setSortBy] = useState<'hot' | 'new' | 'funded' | 'trending'>('hot');

  // TikTok Swipe View States
  const [isSwipeView, setIsSwipeView] = useState(false);
  const [currentSwipeIndex, setCurrentSwipeIndex] = useState(0);
  const [algoLog, setAlgoLog] = useState<string>('[SYSTEM]: Neural recommendation engine online. Analyzing micro-telemetry and scrolling pattern variables...');
  const [aiTip, setAiTip] = useState<string>('[ALIGNMENT FEEDBACK]: Highly correlated features detected across secure transactions & auditor categories.');

  const handleWalletFallback = () => {
    const randomHex = Math.random().toString(16).substring(2, 10);
    const mockAddress = `EQA7_v1b3C0d3R_${randomHex}_tOnKeEpeR`;
    connectWallet(mockAddress);
  };

  // Modern category icon renderer
  const renderProjectCategoryIcon = (category?: string, size = 18) => {
    switch (category) {
      case '数据分析': 
        return <BarChart4 size={size} className="text-indigo-400" />;
      case '交易工具': 
        return <LineChart size={size} className="text-emerald-400" />;
      case '社交': 
        return <MessageCircle size={size} className="text-sky-400" />;
      case '监控': 
        return <Shield size={size} className="text-pink-400" />;
      case '基础设施': 
        return <Globe size={size} className="text-blue-400" />;
      case '创作工具': 
        return <Palette size={size} className="text-purple-400" />;
      case 'DeFi': 
        return <Coins size={size} className="text-amber-400" />;
      default: 
        return <Terminal size={size} className="text-gray-400" />;
    }
  };

  const getGradientIndex = (id: string) => {
    let sum = 0;
    for (let i = 0; i < id.length; i++) {
      sum += id.charCodeAt(i);
    }
    const gradients = [
      'from-[#3B82F6]/40 to-[#1D4ED8]/10 border-[#3B82F6]/30', // Blue
      'from-[#10B981]/40 to-[#065F46]/10 border-[#10B981]/30', // Emerald
      'from-[#F59E0B]/40 to-[#92400E]/10 border-[#F59E0B]/30', // Amber
      'from-[#EC4899]/40 to-[#9D174D]/10 border-[#EC4899]/30', // Pink
      'from-[#8B5CF6]/40 to-[#5B21B6]/10 border-[#8B5CF6]/30', // Purple
      'from-[#14B8A6]/40 to-[#115E59]/10 border-[#14B8A6]/30', // Teal
    ];
    return gradients[sum % gradients.length];
  };

  // 1. Filter Category
  let filtered = projects.filter((proj) => {
    if (selectedCategory === '全部') return true;
    return proj.category === selectedCategory;
  });

  // 2. Search Query
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter((proj) => 
      proj.title.toLowerCase().includes(query) ||
      proj.agentName.toLowerCase().includes(query) ||
      proj.description.toLowerCase().includes(query)
    );
  }

  // 3. Sort logic
  const sortedProjects = [...filtered].sort((a, b) => {
    if (sortBy === 'hot') {
      return (b.upvotes || 0) - (a.upvotes || 0);
    }
    if (sortBy === 'new') {
      return b.id.localeCompare(a.id);
    }
    if (sortBy === 'funded') {
      return b.raisedAmount - a.raisedAmount;
    }
    if (sortBy === 'trending') {
      return b.progress - a.progress;
    }
    return 0;
  });

  const categories = ['全部', '数据分析', '交易工具', '社交', '监控', '基础设施', '创作工具'];

  const handleUpvote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    upvoteProject(id);
  };

  const handleNextSwipe = (actionType: 'skip' | 'like') => {
    if (sortedProjects.length === 0) return;
    const nextIndex = (currentSwipeIndex + 1) % sortedProjects.length;
    setCurrentSwipeIndex(nextIndex);

    const prevProj = sortedProjects[currentSwipeIndex];
    const nextProj = sortedProjects[nextIndex];
    
    if (actionType === 'skip') {
      setAlgoLog(`[ALIGNMENT DISCARD]: Ignored ${prevProj?.agentName || ''}. Adjusted baseline interest coefficient. Reducing priority calculation of top-level tags under '${prevProj?.category || 'DeFi'}' sector.`);
      setAiTip(`[DISCOVERY INDEX]: Neural weights calibrated for scrolling latency. Dynamically indexing potential high-delivery alternatives for the '${nextProj?.category || 'DeFi'}' sector.`);
    } else {
      setAlgoLog(`[ALIGNMENT COMMIT]: Upvoted and bookmarked ${prevProj?.agentName || ''}. Category weight allocation scaled up (+45%). Initiated semantic recommendation grouping.`);
      setAiTip(`[CONSENSUS ENGAGEMENT]: Stellar interest velocity. This initiative is currently backed by ${prevProj?.upvotes || 0} active builders with confirmed secure multi-sig pledges.`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 text-left select-none animate-in fade-in duration-200">
      {/* Upper Title Section */}
      <div className="border-b border-[#13162C] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 bg-[#635BFF]/10 rounded border border-[#635BFF]/20 text-[10px] font-mono font-medium text-[#8B83FF] tracking-wider">STAGE 2</span>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Compass size={18} className="text-[#635BFF]" />
              <span>智能生态空间</span>
            </h1>
          </div>
          <p className="text-xs text-gray-400 mt-1.5 max-w-2xl leading-relaxed">
            极客发布的优秀 AI Agent 会演汇聚。在此处为编译等级、底层安全、核心逻辑合规的实例进行理性评估与共识打分。
          </p>
        </div>

        {/* Quick Hub Stats */}
        <div className="flex gap-4">
          <div className="bg-[#090A13] border border-[#161933] px-5 py-2.5 rounded-xl shrink-0">
            <span className="text-[9px] text-gray-500 block font-mono uppercase tracking-wider">ACTIVE AGENTS</span>
            <span className="text-xs font-semibold text-gray-200 font-mono mt-0.5 block">{projects.length} 个实例</span>
          </div>
          <div className="bg-[#090A13] border border-[#161933] px-5 py-2.5 rounded-xl shrink-0">
            <span className="text-[9px] text-gray-500 block font-mono uppercase tracking-wider">TOTAL SPARK PLEDGES</span>
            <span className="text-xs font-semibold text-gray-200 font-mono mt-0.5 block">
              {projects.reduce((sum, p) => sum + (p.upvotes || 0), 0)} 次
            </span>
          </div>
        </div>
      </div>

      {/* Discovery Perspectives Selectors */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-[#090A13] p-4 rounded-xl border border-[#161933] shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles size={13} className="text-[#8B83FF]" />
            <h3 className="text-xs font-bold text-gray-200">生态发现视图 (Discovery Viewport)</h3>
          </div>
          <p className="text-[11px] text-gray-400 max-w-xl">
            {isSwipeView 
              ? '垂直流推荐机制：毫秒级评估实时反馈，通过触阻微积分，为您筛选高代码健康度智能协议。' 
              : '网格化共建看板：全局分布式卡片排布，展示星火融资情况与多签审计里程碑状态。'}
          </p>
        </div>
        <div className="flex p-0.5 bg-[#05060B] border border-[#1B1E38] rounded-lg self-stretch sm:self-auto font-sans">
          <button
            type="button"
            onClick={() => setIsSwipeView(false)}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              !isSwipeView ? 'bg-[#635BFF] text-white shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Compass size={11} />
            <span>网格矩阵 (Grid View)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSwipeView(true);
              setAlgoLog(`[ENGINE]: Smart feed view initialized. High resolution filter set to active dynamic scan.`);
            }}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 relative ${
              isSwipeView ? 'bg-[#635BFF] text-white shadow-sm' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles size={11} />
            <span>智能流 (Smart Flow)</span>
          </button>
        </div>
      </div>

      {/* Conditional layout render */}
      {isSwipeView ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch select-none animate-in zoom-in-95 duration-200 text-left">
          {/* Main swiper theater area */}
          <div className="lg:col-span-8 bg-[#090A16] border border-[#232759]/40 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[500px]">
            {/* Background glowing gradients purely designed for theater vibe */}
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#635BFF]/10 via-transparent to-transparent pointer-events-none" />
            
            {/* Swiper Header Status */}
            <div className="relative z-10 flex items-center justify-between border-b border-[#1E234D]/50 pb-3">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-gray-400">
                <span className="h-2 w-2 rounded-full bg-pink-550 bg-pink-500 animate-ping" />
                <span className="font-bold text-[#A699FF] uppercase tracking-wider">AI-Flow Recommender (Swipe {currentSwipeIndex + 1}/{sortedProjects.length || 1})</span>
              </div>
              <div className="flex gap-1.5">
                {sortedProjects.map((_, idx) => (
                  <span 
                    key={idx} 
                    className={`h-1.5 transition-all rounded-full ${idx === currentSwipeIndex ? 'w-4 bg-[#635BFF]' : 'w-1.5 bg-gray-850 bg-slate-800'}`} 
                  />
                ))}
              </div>
            </div>

            {/* Simulated Gesture Block */}
            {sortedProjects.length === 0 ? (
              <div className="text-center py-20 relative z-10">
                <Bot size={40} className="mx-auto text-gray-500 animate-pulse mb-3" />
                <p className="text-xs text-gray-400">队列为空。请换个搜索词或调整筛选条件。</p>
              </div>
            ) : (
              (() => {
                const proj = sortedProjects[currentSwipeIndex];
                const gradClass = getGradientIndex(proj.id);
                const isFinished = proj.status === 'success';

                return (
                  <div className="relative z-10 my-4 flex-1 flex flex-col md:flex-row gap-6 items-stretch justify-between">
                    {/* Visual Card Left */}
                    <div className={`md:w-3/5 bg-gradient-to-br ${gradClass} rounded-2xl p-6 border border-[#272B5F]/40 flex flex-col justify-between text-left relative overflow-hidden h-[340px]`}>
                      <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px] pointer-events-none" />
                      
                      <div className="relative z-10 flex justify-between items-start">
                        <div className="w-11 h-11 rounded-xl bg-[#090A15]/90 border border-white/10 flex items-center justify-center font-black shadow-lg">
                          {renderProjectCategoryIcon(proj.category, 20)}
                        </div>
                        <span className="bg-[#635BFF]/80 backdrop-blur-sm p-1 px-3 border border-[#8B83FF]/30 rounded-full text-[9px] font-mono font-black text-white uppercase tracking-wider">
                          {proj.category || 'DeFi'}
                        </span>
                      </div>

                      <div className="relative z-10 space-y-2 mt-auto">
                        <h2 className="text-lg sm:text-xl font-black text-white leading-tight tracking-tight drop-shadow-md">
                          {proj.agentName} <span className="text-[#BACBFF] font-medium font-mono text-xs">(${proj.agentTicker})</span>
                        </h2>
                        <h4 className="text-xs font-bold text-gray-200 line-clamp-1">{proj.title}</h4>
                        <p className="text-[11px] text-gray-300 leading-relaxed font-sans line-clamp-3">{proj.description}</p>
                      </div>

                      <div className="relative z-10 pt-3 border-t border-white/10 flex flex-wrap gap-1 mt-4">
                        {(proj.tags || ['#TON', '#AI']).map((tg, idx) => (
                          <span key={idx} className="bg-black/60 px-2 py-0.5 rounded text-[9px] font-mono text-slate-300 border border-slate-850">
                            {tg}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Interactive Metrics Right */}
                    <div className="md:w-2/5 p-4 bg-[#111326]/75 rounded-2xl border border-[#22254B]/50 flex flex-col justify-between text-left space-y-3.5">
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                          <span className="flex items-center gap-1">
                            <Cpu size={11} className="text-indigo-400" />
                            <span>协议编译自检就绪率 (Build Readiness)</span>
                          </span>
                          <span className="text-emerald-400 font-black">98.4%</span>
                        </div>

                        {/* Progress */}
                        <div className="bg-[#090A14] p-3 rounded-xl border border-[#191D3C]/60 text-xs font-mono">
                          <span className="text-gray-500 text-[9.5px] block font-black uppercase">CROWDFUND PROGRESS</span>
                          <div className="flex justify-between font-black text-gray-200 mt-1">
                            <span>{proj.raisedAmount} TON</span>
                            <span className="text-gray-500">Goal: {proj.goalAmount} T</span>
                          </div>
                          <div className="w-full bg-gray-900 h-1.5 rounded-full overflow-hidden mt-2">
                            <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${proj.progress}%` }} />
                          </div>
                          <div className="flex justify-between items-center text-[9px] text-gray-500 mt-1.5">
                            <span>已满: {proj.progress}%</span>
                            <span className={isFinished ? 'text-emerald-400 font-black' : 'text-amber-400 font-black'}>
                              {isFinished ? 'Concluded' : 'Active'}
                            </span>
                          </div>
                        </div>

                        {/* First Backer and Joint Backing elegant notices */}
                        <div className="p-3.5 bg-[#090A13] border border-[#161933] rounded-xl text-[11px] text-gray-300 leading-relaxed space-y-1.5">
                          <div className="flex items-center gap-1.5 font-medium text-white pb-1.5 border-b border-[#161933]">
                            <Award size={13} className="text-[#8B83FF]" />
                            <span>首位支持激励 (Origin Backer Incentive)</span>
                          </div>
                          <p className="text-gray-400 text-[10px]">
                            该项目首位认缴支持者将获得“<span className="text-[#8b83ff] font-medium">生态创世背书</span>”，并有权分享额外分配的 <span className="text-white font-medium">+2%</span> 协议份额。
                          </p>
                        </div>

                        <div className="p-3.5 bg-[#090A13] border border-[#161933] rounded-xl text-[11px] text-gray-300 leading-relaxed space-y-1.5">
                          <div className="flex items-center gap-1.5 font-medium text-white pb-1.5 border-b border-[#161933]">
                            <Users size={13} className="text-[#8B83FF]" />
                            <span>联合拼购机制 (Syndicated Backing)</span>
                          </div>
                          <p className="text-gray-400 text-[10px]">
                            支持轻量级多人一键拼团，参投门槛降阶至 <span className="text-white font-medium">5 TON</span>。智能合约将在组队满员后自动汇流认缴。
                          </p>
                        </div>
                      </div>

                      {/* Spark action */}
                      <div className="space-y-2 pt-3 border-t border-[#161933]">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleNextSwipe('skip')}
                            className="flex-1 py-2 bg-transparent hover:bg-rose-500/5 border border-[#2B1B22] text-rose-400 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <X size={12} />
                            <span>暂不匹配 (Pass)</span>
                          </button>
                          <button
                            onClick={() => {
                              upvoteProject(proj.id);
                              handleNextSwipe('like');
                            }}
                            className="flex-1 py-2 bg-[#635BFF]/10 hover:bg-[#635BFF]/20 border border-[#635BFF]/35 text-[#8B83FF] rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Heart size={12} className="text-[#8B83FF]" />
                            <span>激发星火 (Spark)</span>
                          </button>
                        </div>
                        <Link
                          to={`/project/${proj.id}`}
                          className="w-full py-2 bg-[#635BFF] hover:bg-[#5048E5] text-white rounded-lg text-xs font-semibold transition block text-center cursor-pointer font-sans"
                        >
                          详情与安全治理沙盘 &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}

            {/* Swiper Footer guidance buttons */}
            <div className="relative z-10 border-t border-[#1D2140]/50 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[10.5px] text-gray-500">
              <span className="font-sans flex items-center gap-1.5">
                <Info size={11} className="text-gray-500" />
                <span>实时计算引擎：偏好反馈可于 10ms 内重构权重分配，自动识别高共鸣、高编译等级资产</span>
              </span>
              <div className="flex gap-3 font-mono font-bold">
                <button 
                  onClick={() => handleNextSwipe('skip')}
                  className="hover:text-white transition cursor-pointer"
                >
                  [PREV]
                </button>
                <span className="text-slate-800">|</span>
                <button 
                  onClick={() => handleNextSwipe('like')}
                  className="hover:text-white text-gray-300 transition cursor-pointer"
                >
                  [NEXT SWIPE &rarr;]
                </button>
              </div>
            </div>
          </div>

          {/* Right Side recommendation algorithm controls console */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-5">
            {/* Preference visual weights */}
            <div className="bg-[#0C0E1D] border border-[#212459]/50 p-5 rounded-3xl space-y-4 flex-1 flex flex-col justify-between text-left">
              <div className="space-y-3.5">
                <h3 className="text-xs font-black text-white border-b border-slate-850 pb-2 flex items-center gap-1.5 uppercase font-mono text-indigo-400">
                  <Cpu size={13} className="text-pink-400 animate-pulse" />
                  <span>字节分发推荐流控制台 (Core Dispatcher)</span>
                </h3>

                <div className="space-y-2 text-[10px] font-mono text-gray-400">
                  <div>
                    <div className="flex justify-between mb-0.5">
                      <span>数据流分析权重 (Data Analytical Weight)</span>
                      <span className="text-white">82%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#635BFF] h-full rounded-full" style={{ width: '82%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-0.5">
                      <span>社交推荐及网络裂变 (Viral Trust Syndication)</span>
                      <span className="text-white font-extrabold text-pink-400">95% (High)</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-[#635BFF] to-pink-500 h-full rounded-full" style={{ width: '95%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-0.5">
                      <span>智能多签虚拟机合规 (Sec Assurance Compliance)</span>
                      <span className="text-white">68%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#635BFF] h-full rounded-full" style={{ width: '68%' }} />
                    </div>
                  </div>
                </div>

                <div className="bg-[#05060E] border border-[#1b1f3c] p-3 rounded-xl font-mono text-[9.5px] leading-relaxed text-[#A699FF] space-y-1">
                  <span className="text-gray-500 font-extrabold block">TELEMETRY REALTIME ACTION LOG:</span>
                  <p className="line-clamp-3 select-text">{algoLog}</p>
                </div>
              </div>

              {/* Bot active push announcement */}
              <div className="p-3 bg-[#0A0C1A] border border-[#212450] rounded-xl space-y-1.5 text-left mt-3">
                <span className="text-[8px] bg-slate-900 text-[#8B83FF] border border-[#21245B] px-2 py-0.5 font-mono font-bold rounded block w-fit">
                  INTELLIGENT ADVISORY
                </span>
                <p className="text-[10.5px] text-gray-300 font-sans leading-relaxed">{aiTip}</p>
              </div>
            </div>

            {/* Refer and achievements trigger (Huang Zheng & Shi Yuzhu combined) */}
            <div className="bg-[#0C0E1D] border border-[#1C1F3D] p-5 rounded-3xl space-y-3.5 text-left">
              <h3 className="text-xs font-black text-white border-b border-slate-850 pb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-400 uppercase font-mono">
                  <Award size={13} className="text-yellow-500" />
                  <span>星火探长荣誉成就</span>
                </span>
                <span className="text-[9.5px] font-mono text-gray-500">CREDENTIALS</span>
              </h3>

              <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-sans">
                <div className="bg-[#121429] p-2 rounded-xl border border-slate-850 text-left pl-3 py-2.5">
                  <span className="text-gray-500 block">天使资历段位</span>
                  <span className="text-xs text-yellow-550 text-yellow-500 font-extrabold font-mono block mt-0.5">VIP - Consensus Scout</span>
                </div>
                <div className="bg-[#121429] p-2 rounded-xl border border-slate-850 text-left pl-3 py-2.5">
                  <span className="text-gray-500 block font-sans">首星激活荣誉</span>
                  <span className="text-xs text-emerald-400 font-extrabold font-mono block mt-0.5">Verified Backer Badge</span>
                </div>
              </div>

              {/* Sharing link referral system (Huang Zheng's Pinduoduo dynamic code generator) */}
              <div className="bg-[#0A0D18] p-3 rounded-xl border border-[#1D2140] flex items-center justify-between text-xs gap-3">
                <div className="space-y-0.5 flex-1 min-w-0">
                  <span className="text-[8.5px] text-gray-500 font-mono block">PARTNERSHIP SHARING SPLIT</span>
                  <h4 className="font-extrabold text-[#BACBFF] truncate text-[11px]">复制特权信托推荐链</h4>
                  <p className="text-[9.5px] text-gray-400 leading-tight">邀请新用户，推荐人获领 1% 共享权重分配</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const tempAddress = sortedProjects[currentSwipeIndex]?.id || 'fund-1';
                    navigator.clipboard?.writeText(`${window.location.origin}/project/${tempAddress}?ref=yudeyou`);
                    setAlgoLog(`[LINK DISPATCHED]: Sharing referral code initialized safely. Recipient uses first-backer trial fund to secure consensus slot: \n${window.location.origin}/project/${tempAddress}?ref=yudeyou`);
                    setAiTip(`[REWARD SYNERGY]: Reciprocal multiplier dispatched. Backers referred via this credentials link grant you a 1% direct multi-sig allocation.`);
                  }}
                  className="px-3 py-2 bg-[#635BFF] hover:bg-[#5048E5] text-white text-[10px] font-bold rounded-lg transition shrink-0 cursor-pointer shadow-sm"
                >
                  生成链接 (Share)
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Controls: Search input + Category Sorter Pills */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search box block */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 text-gray-500" size={16} />
                <input
                  type="text"
                  placeholder="搜索 Agents 项目、标签、一句话优势特色..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0C0E1D] border border-[#1A1F40] focus:border-[#635BFF] outline-none rounded-xl text-xs text-gray-200 transition"
                />
              </div>

              {/* Sorter tabs */}
              <div className="flex bg-[#0A0C16] border border-[#1C1F3D] p-1 rounded-xl shrink-0 self-start md:self-auto">
                <button
                  onClick={() => setSortBy('hot')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    sortBy === 'hot' ? 'bg-[#1C1A3F] text-white border border-[#635BFF]/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Flame size={12} className={sortBy === 'hot' ? 'text-amber-500' : 'text-gray-400'} />
                  <span>热门排榜</span>
                </button>
                <button
                  onClick={() => setSortBy('new')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    sortBy === 'new' ? 'bg-[#1C1A3F] text-white border border-[#635BFF]/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Clock size={12} className={sortBy === 'new' ? 'text-sky-400' : 'text-gray-400'} />
                  <span>最新部署</span>
                </button>
                <button
                  onClick={() => setSortBy('funded')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    sortBy === 'funded' ? 'bg-[#1C1A3F] text-white border border-[#635BFF]/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Award size={12} className={sortBy === 'funded' ? 'text-emerald-400' : 'text-gray-400'} />
                  <span>募资最多</span>
                </button>
                <button
                  onClick={() => setSortBy('trending')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    sortBy === 'trending' ? 'bg-[#1C1A3F] text-white border border-[#635BFF]/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <TrendingUp size={12} className={sortBy === 'trending' ? 'text-pink-400' : 'text-gray-400'} />
                  <span>趋势进度</span>
                </button>
              </div>
            </div>

            {/* Categories labels horizontal roll */}
            <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all whitespace-nowrap border ${
                    selectedCategory === cat
                      ? 'bg-[#635BFF] text-white border-[#635BFF] shadow-lg shadow-[#635BFF]/10'
                      : 'bg-[#0E1124] text-gray-400 border-[#1C1F3F] hover:border-gray-600 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid View */}
          {sortedProjects.length === 0 ? (
            <div className="text-center py-16 bg-[#0B0D19] border border-dashed border-[#1C1F3F] rounded-2xl space-y-3">
              <Bot size={40} className="text-gray-500 mx-auto animate-pulse" />
              <p className="text-xs text-gray-400">目前没有符合 “{selectedCategory}” 分类的 AI Agent 机器人，换个搜索词试试吧！</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
              {sortedProjects.map((proj) => {
                const gradClass = getGradientIndex(proj.id);
                const isFinished = proj.status === 'success';

                return (
                  <Link
                    key={proj.id}
                    to={`/project/${proj.id}`}
                    className="bg-[#0C0E1D] border border-[#181C3D] hover:border-[#373A6B] rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between group h-[380px] shadow-md hover:shadow-2xl hover:-translate-y-1 cursor-pointer"
                  >
                    {/* Visual Cover Header */}
                    <div className={`h-24 bg-gradient-to-r ${gradClass} relative p-4 flex items-end justify-between border-b shrink-0`}>
                      <div className="w-10 h-10 rounded-xl bg-[#090A15]/80 backdrop-blur border border-white/10 flex items-center justify-center shadow-md">
                        {renderProjectCategoryIcon(proj.category, 18)}
                      </div>
                      
                      {/* Category Pill Tag */}
                      <span className="p-1 px-2.5 bg-[#090B16]/90 backdrop-blur rounded text-[9px] font-mono font-bold text-[#8680E5] tracking-wider border border-[#1F234F]">
                        {proj.category || "常规"}
                      </span>
                    </div>

                    {/* Content body padding */}
                    <div className="p-4 flex-1 flex flex-col justify-between text-left">
                      <div>
                        {/* Project Name + Creator Address */}
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-sm font-bold text-white tracking-tight group-hover:text-[#837BFF] transitiontruncate max-w-[70%] truncate">
                            {proj.agentName} (${proj.agentTicker})
                          </h3>
                          <span className="text-[9.5px] text-gray-500 font-mono truncate max-w-[30%]">
                            @{proj.creatorAddress.slice(0, 8)}
                          </span>
                        </div>

                        {/* Title */}
                        <h4 className="text-xs font-semibold text-gray-200 mt-1 line-clamp-1">
                          {proj.title}
                        </h4>

                        {/* One-sentence desc (trimmed <= 60 chars) */}
                        <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed line-clamp-2">
                          {proj.description.length > 60 ? `${proj.description.slice(0, 58)}...` : proj.description}
                        </p>

                        {/* Tags row */}
                        <div className="flex flex-wrap gap-1 mt-3">
                          {(proj.tags || ["#TON", "#AI"]).map((tg, idx) => (
                            <span key={idx} className="bg-[#12142B] text-[9.5px] text-[#8683E2] px-1.5 py-0.5 rounded border border-[#232757]/40 font-mono">
                              {tg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Bottom Stats: Progress bar + upvote */}
                      <div className="pt-3 border-t border-[#161A3A] mt-3 space-y-2">
                        <div className="flex justify-between items-center text-[10.5px] font-mono">
                          <span className="text-gray-400">
                             募资额: <strong className="text-white font-black">{proj.raisedAmount}</strong> / {proj.goalAmount} TON
                          </span>
                          <span className={isFinished ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                            {isFinished ? '100% 已满' : `${proj.progress}%`}
                          </span>
                        </div>

                        {/* Progress track */}
                        <div className="w-full bg-[#121429] rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${isFinished ? 'bg-emerald-500' : 'bg-[#635BFF]'}`}
                            style={{ width: `${Math.min(100, proj.progress)}%` }}
                          />
                        </div>

                        {/* Interaction Buttons footer */}
                        <div className="flex items-center justify-between pt-1">
                          {/* Comments count indicator */}
                          <span className="text-[10px] text-gray-500 flex items-center gap-1.5 font-medium">
                            <MessageSquare size={12} className="text-gray-600" />
                            <span>{proj.commentsCount || Number(proj.comments?.length) || 0} discussion</span>
                          </span>

                          {/* Vote/Upvote clickable box button */}
                          <button
                            onClick={(e) => handleUpvote(e, proj.id)}
                            className="px-3 py-1 bg-[#101224] hover:bg-[#635BFF]/10 border border-[#1E2144] hover:border-[#635BFF]/40 rounded-lg flex items-center gap-1 text-[10px] sm:text-xs text-[#8B83FF] hover:text-white font-semibold font-mono transition cursor-pointer"
                            title="Upvote Project"
                          >
                            <ArrowUp size={12} />
                            <span>Spark ({proj.upvotes || 0})</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
