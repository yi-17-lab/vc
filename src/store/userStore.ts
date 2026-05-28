import { create } from 'zustand';
import { UserProfile } from '../types';

interface UserState {
  walletAddress: string | null;
  isConnected: boolean;
  profile: UserProfile | null;
  connectWallet: (address: string) => void;
  disconnectWallet: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addFunds: (tonAmount: number, vcAmount: number) => void;
}

export const useUserStore = create<UserState>((set) => {
  // Load initial state safely from localStorage
  const storedAddress = typeof window !== 'undefined' ? localStorage.getItem('vc_wallet_address') : null;
  const storedProfile = typeof window !== 'undefined' ? localStorage.getItem('vc_user_profile') : null;

  const initialAddress = storedAddress || null;
  const initialProfile: UserProfile | null = storedProfile
    ? JSON.parse(storedProfile)
    : storedAddress
      ? {
          walletAddress: storedAddress,
          username: `VibeDev_${storedAddress.slice(2, 6)}`,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${storedAddress}`,
          balanceTON: 154.2,
          balanceVC: 21500,
          isRegistered: true,
          role: 'both',
          createdAt: new Date().toISOString(),
        }
      : null;

  return {
    walletAddress: initialAddress,
    isConnected: !!initialAddress,
    profile: initialProfile,
    connectWallet: (address: string) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('vc_wallet_address', address);
      }
      const defaultProfile: UserProfile = {
        walletAddress: address,
        username: `VibeDev_${address.slice(2, 6)}`,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${address}`,
        balanceTON: 154.2,
        balanceVC: 21500,
        isRegistered: true,
        role: 'both',
        createdAt: new Date().toISOString(),
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('vc_user_profile', JSON.stringify(defaultProfile));
      }
      set({ walletAddress: address, isConnected: true, profile: defaultProfile });
    },
    disconnectWallet: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('vc_wallet_address');
        localStorage.removeItem('vc_user_profile');
      }
      set({ walletAddress: null, isConnected: false, profile: null });
    },
    updateProfile: (updates) => {
      set((state) => {
        if (!state.profile) return {};
        const newProfile = { ...state.profile, ...updates };
        if (typeof window !== 'undefined') {
          localStorage.setItem('vc_user_profile', JSON.stringify(newProfile));
        }
        return { profile: newProfile };
      });
    },
    addFunds: (tonAmount, vcAmount) => {
      set((state) => {
        if (!state.profile) return {};
        const newProfile = {
          ...state.profile,
          balanceTON: Number((state.profile.balanceTON + tonAmount).toFixed(2)),
          balanceVC: Number((state.profile.balanceVC + vcAmount).toFixed(2)),
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem('vc_user_profile', JSON.stringify(newProfile));
        }
        return { profile: newProfile };
      });
    },
  };
});
