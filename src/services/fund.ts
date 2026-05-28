import { CrowdfundingProject } from '../types';

export const FundAPI = {
  getStats: async () => {
    return {
      totalAgents: 42,
      totalRaisedTON: 148900,
      activeInvestors: 1850,
      developerIncomeUSD: 382000
    };
  }
};
