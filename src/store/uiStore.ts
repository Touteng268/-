/**
 * UI状态管理
 * 仅处理UI临时状态
 */

import { create } from 'zustand';

type ViewType = 'earth' | 'country' | 'story' | 'collection' | 'daily' | 'exploration';

interface UIState {
  // 当前视图
  currentView: ViewType;
  
  // 搜索
  searchQuery: string;
  
  // 侧边栏
  sidebarOpen: boolean;
  
  // 过渡动画
  isTransitioning: boolean;

  // 成就弹窗
  achievementModalOpen: boolean;

  // 动作
  setView: (view: ViewType) => void;
  setSearchQuery: (query: string) => void;
  toggleSidebar: () => void;
  setTransitioning: (transitioning: boolean) => void;
  closeAchievementModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  currentView: 'earth',
  searchQuery: '',
  sidebarOpen: false,
  isTransitioning: false,
  achievementModalOpen: false,

  setView: (view) => set({ currentView: view }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setTransitioning: (transitioning) => set({ isTransitioning: transitioning }),

  closeAchievementModal: () => set({ achievementModalOpen: false }),
}));
