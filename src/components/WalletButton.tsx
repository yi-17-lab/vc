import { useState, useRef, useEffect } from 'react';
import { Wallet, ChevronDown, Check, Coins, Flame, LogOut, Copy } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { TONService } from '../services/ton';

export default function WalletButton() {
  const { walletAddress, isConnected, profile, connectWallet, disconnectWallet, addFunds } = useUserStore();
  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [faucetSuccess, setFaucetSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleConnectSimulated = (walletType: string) => {
    // Generate an authentic lookalike TON address
    const randomHex = Math.random().toString(16).substring(2, 10);
    const mockAddress = `EQA7_v1b3C0d3R_${randomHex}_tOnKeEpeR_888`;
    connectWallet(mockAddress);
    setShowModal(false);
  };

  const handleCopy = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const triggerFaucet = () => {
    addFunds(100, 5000);
    setFaucetSuccess(true);
    setTimeout(() => {
      setFaucetSuccess(false);
    }, 2500);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {isConnected && profile ? (
        <div className="flex items-center gap-2">
          {/* TON & VC Balances in navbar */}
          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 bg-[#121320] border border-[#21233D] rounded-full text-xs font-mono text-gray-400">
            <span className="flex items-center gap-1 text-sky-400">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
              {profile.balanceTON} TON
            </span>
            <span className="text-[#32365A]">|</span>
            <span className="flex items-center gap-1 text-[#635BFF]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#635BFF]"></span>
              {profile.balanceVC} $VC
            </span>
          </div>

          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-[#17192A] hover:bg-[#20233C] border border-[#272A4E] text-[#E4E6FB] rounded-full text-sm font-medium transition-all group cursor-pointer"
          >
            <div className="w-5.5 h-5.5 rounded-full bg-gradient-to-r from-[#635BFF] to-sky-400 flex items-center justify-center font-bold text-[10px] text-white">
              TON
            </div>
            <span className="font-mono text-xs text-gray-300">
              {TONService.shortenAddress(walletAddress || "")}
            </span>
            <ChevronDown size={14} className={`text-gray-400 group-hover:text-gray-200 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#635BFF] hover:bg-[#5048E5] text-white rounded-full text-sm font-medium shadow-lg shadow-[#635BFF]/20 hover:shadow-[#635BFF]/30 active:scale-95 transition-all cursor-pointer"
        >
          <Wallet size={15} />
          <span>Connect Wallet</span>
        </button>
      )}

      {/* Wallet Dropdown Actions */}
      {showDropdown && profile && (
        <div className="absolute right-0 mt-2 w-64 bg-[#0F101E] border border-[#242646] rounded-xl shadow-2xl p-3 z-50 text-left animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="pb-2 mb-2 border-b border-[#21233D]">
            <span className="text-[10px] text-gray-500 font-mono tracking-wider block">CURRENT WORKSPACE</span>
            <span className="text-xs text-gray-300 font-semibold truncate block mt-0.5">{profile.username}</span>
            <div className="mt-1 flex items-center justify-between text-[11px] text-gray-400 bg-[#121323] p-1.5 rounded font-mono">
              <span className="truncate max-w-[150px]">{walletAddress}</span>
              <button 
                onClick={handleCopy} 
                className="text-gray-500 hover:text-white p-0.5 transition"
                title="Copy Address"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            {/* Show Balance on mobile menu */}
            <div className="sm:hidden p-2 bg-[#121323] rounded-lg mb-2 text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">TON:</span>
                <span className="text-sky-400 font-semibold">{profile.balanceTON} TON</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">$VC:</span>
                <span className="text-[#635BFF] font-semibold">{profile.balanceVC} $VC</span>
              </div>
            </div>

            {/* Faucet button */}
            <button
              onClick={triggerFaucet}
              disabled={faucetSuccess}
              className={`w-full flex items-center justify-between px-3 py-2 ${faucetSuccess ? 'bg-emerald-950/40 border-emerald-900/40 text-emerald-300' : 'bg-[#1D172F] hover:bg-[#281E43] border border-[#3E2B6B]/40 text-[#B89CF8]'} rounded-lg text-xs font-medium transition cursor-pointer`}
            >
              <span className="flex items-center gap-1.5">
                <Coins size={14} className={faucetSuccess ? 'text-emerald-400' : 'text-[#9A7DFA]'} />
                {faucetSuccess ? 'Claimed successfully!' : 'Claim Faucet (+100 TON / VC)'}
              </span>
              {!faucetSuccess && <span className="bg-[#635BFF]/35 text-[9px] text-[#D8CEFC] px-1.5 py-0.5 rounded font-mono">FREE</span>}
            </button>

            <button
              onClick={() => {
                disconnectWallet();
                setShowDropdown(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-rose-950/30 text-rose-400 hover:text-rose-300 rounded-lg text-xs font-medium transition cursor-pointer text-left"
            >
              <LogOut size={14} />
              <span>Disconnect Wallet</span>
            </button>
          </div>
        </div>
      )}

      {/* Ton Wallet Selection Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="bg-[#0C0D1B] border border-[#23264A] rounded-2xl w-full max-w-md p-6 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-white transition cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-white tracking-tight">Connect your TON Wallet</h3>
            <p className="text-xs text-gray-400 mt-1 mb-6">
              Select your preferred TON wallet to access the active VC market, crowdfunding platforms and developer workshop.
            </p>

            <div className="space-y-2.5">
              {[
                { name: 'Tonkeeper', id: 'tonkeeper', icon: '💎', desc: 'Popular decentralized TON wallet' },
                { name: 'Telegram Self-Custodial', id: 'telegram', icon: '✈️', desc: 'Secure wallet inside Telegram application' },
                { name: 'Tonhub', id: 'tonhub', icon: '🎛️', desc: 'Advanced staking and gaming ecosystem wallet' },
                { name: 'MyTonWallet', id: 'mytonwallet', icon: '📁', desc: 'Feature-rich multi-account browser extension' }
              ].map((wallet) => (
                <button
                  key={wallet.id}
                  onClick={() => handleConnectSimulated(wallet.name)}
                  className="w-full flex items-center justify-between p-3.5 bg-[#121425] hover:bg-[#1A1D39] border border-[#202345] hover:border-[#383C74] rounded-xl text-left group transition-all duration-200 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{wallet.icon}</span>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-200 group-hover:text-white transition">{wallet.name}</h4>
                      <p className="text-xs text-gray-500">{wallet.desc}</p>
                    </div>
                  </div>
                  <ChevronDown size={14} className="text-gray-500 group-hover:text-gray-300 -rotate-90" />
                </button>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#1C1E37] text-center text-[10px] text-gray-500">
              By connecting your wallet, you agree to comply with VibeCoder automated smart contracting operations.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Mock X component in case it's not imported
function X({ size, className }: { size?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 16} height={size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}
