export interface Agent {
  id: string;
  name: string;
  ticker: string;
  description: string;
  creator: string;
  walletAddress?: string;
  status: 'draft' | 'funding' | 'running' | 'paused';
  category: 'Trading' | 'Gaming' | 'Social' | 'Utility' | 'DeFi';
  capabilities: string[];
  performance: {
    roi: number; // Annualized or Total return
    winRate?: number;
    tvl?: number;
    gasUsed?: number;
  };
  revenueModel: string;
  githubUrl?: string;
  avatarUrl?: string;
  createdAt: string;
}
