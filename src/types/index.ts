export * from './agent';
export * from './crowdfunding';
export * from './token';

export interface UserProfile {
  walletAddress: string;
  username: string;
  avatar: string;
  balanceTON: number;
  balanceVC: number;
  isRegistered: boolean;
  role: 'developer' | 'investor' | 'both';
  createdAt: string;
  referralsCount?: number;
  hasClaimedTrial?: boolean;
}
