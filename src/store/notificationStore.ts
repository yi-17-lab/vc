import { create } from 'zustand';

export interface SidebarNotification {
  id: string;
  projectId: string;
  projectName: string;
  ticker: string;
  type: 'milestone' | 'fund_release' | 'revenue_split';
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  amountTON?: number;
  amountVC?: number;
}

interface NotificationState {
  notifications: SidebarNotification[];
  unreadCount: number;
  addNotification: (notification: Omit<SidebarNotification, 'id' | 'isRead' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  simulateMilestoneEvent: () => void;
}

const initialNotifications: SidebarNotification[] = [
  {
    id: "notif-1",
    projectId: "fund-3",
    projectName: "TrendBot Pro",
    ticker: "TBP",
    type: "fund_release",
    title: "🚀 $TBP 阶段 4 收益资金自动结算拨付完成",
    description: "开发团队已完成全网分税自动路由机制，120 TON 及 3,000 $VC 尾盘保证金已安全划拨进入流动结算合约底座。",
    timestamp: "2026-05-27T10:14:00Z",
    isRead: false,
    amountTON: 120,
    amountVC: 3000
  },
  {
    id: "notif-2",
    projectId: "fund-1",
    projectName: "OmniSocial Influencer",
    ticker: "OSA",
    type: "milestone",
    title: "✨ OmniSocial 阶段 1 「核心推特交互升级」顺利达成",
    description: "大语言模型动态阅读与自动 Farcaster 智能发布静态代码完成多签中继审核，恭喜该里程碑顺利解禁通航！",
    timestamp: "2026-05-26T18:22:00Z",
    isRead: true
  }
];

export const useNotificationStore = create<NotificationState>((set, get) => {
  return {
    notifications: initialNotifications,
    unreadCount: initialNotifications.filter(n => !n.isRead).length,

    addNotification: (notif) => {
      const newNotif: SidebarNotification = {
        ...notif,
        id: `notif-${Date.now()}`,
        isRead: false,
        timestamp: new Date().toISOString()
      };

      set((state) => {
        const nextList = [newNotif, ...state.notifications];
        return {
          notifications: nextList,
          unreadCount: nextList.filter(n => !n.isRead).length
        };
      });
    },

    markAsRead: (id) => {
      set((state) => {
        const nextList = state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
        return {
          notifications: nextList,
          unreadCount: nextList.filter(n => !n.isRead).length
        };
      });
    },

    markAllAsRead: () => {
      set((state) => {
        const nextList = state.notifications.map(n => ({ ...n, isRead: true }));
        return {
          notifications: nextList,
          unreadCount: 0
        };
      });
    },

    clearAll: () => {
      set({
        notifications: [],
        unreadCount: 0
      });
    },

    simulateMilestoneEvent: () => {
      const projectsPool = [
        {
          id: "fund-1",
          name: "OmniSocial Influencer",
          ticker: "OSA",
          milestones: [
            "全网分税智能合约防重放升级",
            "Tonkeeper 专用订阅支付插件发布",
            "自主 AI 社区投票反馈模块上线"
          ]
        },
        {
          id: "fund-2",
          name: "CodeVibe Auditor",
          ticker: "CVA",
          milestones: [
            "静态数据溢出特征扫描测试通过",
            "大语言模型本地并发微调测试就绪",
            "白帽子公开审查激励池设立完毕"
          ]
        },
        {
          id: "fund-3",
          name: "TrendBot Pro",
          ticker: "TBP",
          milestones: [
            "多链联签收益分流上线",
            "AMM 初始流动性注入自动划账"
          ]
        }
      ];

      const chosenProj = projectsPool[Math.floor(Math.random() * projectsPool.length)];
      const chosenMilestone = chosenProj.milestones[Math.floor(Math.random() * chosenProj.milestones.length)];
      
      const isMilestone = Math.random() > 0.4;
      
      if (isMilestone) {
        get().addNotification({
          projectId: chosenProj.id,
          projectName: chosenProj.name,
          ticker: chosenProj.ticker,
          type: "milestone",
          title: `🏆 ${chosenProj.name} 新里程碑验证通过`,
          description: `「${chosenMilestone}」通过多签卫士节点联合核数。恭喜项目朝着完全商业化迈出坚实一步！`
        });
      } else {
        const randTon = Math.floor(Math.random() * 150) + 20;
        const randVc = Math.floor(Math.random() * 4000) + 500;
        get().addNotification({
          projectId: chosenProj.id,
          projectName: chosenProj.name,
          ticker: chosenProj.ticker,
          type: "fund_release",
          title: `💰 ${chosenProj.name} 资金池自动释放结算`,
          description: `由于达到既定代码可用阶段，智能托管中心成功释放 ${randTon} TON 及 ${randVc} $VC 并派拨给全网星火投资人！`,
          amountTON: randTon,
          amountVC: randVc
        });
      }
    }
  };
});
