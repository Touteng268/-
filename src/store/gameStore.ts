/**
 * 游戏状态管理 - Zustand Store
 * 分层架构：状态层
 * 仅包含数据切片，不包含业务逻辑
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 七大地区定义
export const CONTINENTS = [
  { id: 'east-asia', name: '东亚', color: '#D93025', icon: '🏯' },
  { id: 'south-asia', name: '南亚', color: '#FF8F00', icon: '🛕' },
  { id: 'middle-east', name: '中东', color: '#8B4513', icon: '🏛️' },
  { id: 'europe', name: '欧洲', color: '#005BAA', icon: '🏰' },
  { id: 'africa', name: '非洲', color: '#FFB300', icon: '🦁' },
  { id: 'south-america', name: '南美', color: '#2E7D32', icon: '🌴' },
  { id: 'north-america', name: '北美', color: '#8D6E63', icon: '🦅' },
] as const;

export type ContinentId = typeof CONTINENTS[number]['id'];

// 地区到国家的映射
export const REGION_COUNTRIES: Record<ContinentId, string[]> = {
  'east-asia': ['china', 'japan'],
  'south-asia': ['india'],
  'middle-east': ['egypt', 'mesopotamia'],
  'europe': ['greece', 'nordic'],
  'africa': ['yoruba'],
  'south-america': ['maya'],
  'north-america': ['native-american'],
};

// 成就定义
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  hidden?: boolean; // 隐藏成就，解锁前不显示条件
}

// 成就解锁通知
export interface AchievementNotification {
  id: string;
  name: string;
  icon: string;
  shown: boolean;
}

// 消消乐游戏状态
export interface Match3State {
  board: number[][];
  score: number;
  moves: number;
  isProcessing: boolean;
}

// 游戏状态接口
interface GameState {
  // 收集进度
  collectedCharacters: string[];
  collectedLandmarks: string[];
  collectedCountries: string[];
  
  // 解锁内容
  unlockedHidden: string[];
  
  // 答题相关
  correctStreak: number;
  totalCorrect: number;
  totalAnswered: number;
  
  // 成就
  achievements: Achievement[];
  
  // 成就通知队列
  achievementNotifications: AchievementNotification[];
  
  // 统计数据
  totalMatch3Games: number;       // 总消消乐完成次数
  totalMatch3Score: number;       // 总消消乐得分
  
  // 每日答题
  lastDailyDate: string | null;
  dailyCompleted: boolean;
  
  // 探索游戏
  explorationGamesPlayed: number;

  // ============ 爬塔消消乐相关状态 ============
  // 当前选择的洲
  selectedContinent: ContinentId | null;
  
  // 五大洲各自点亮的位置列表
  continentProgress: Record<ContinentId, string[]>;
  
  // 各大洲最高通关层数 (0=未通关, 1=通关1层, ...)
  maxClearedFloor: Record<ContinentId, number>;
  
  // 当前爬塔状态
  currentTower: {
    floor: number;           // 当前层数 (1-10)
    isPlaying: boolean;      // 是否正在玩
    match3: Match3State;      // 消消乐游戏状态
  };

  // 是否显示答题弹窗
  showQuizModal: boolean;
  
  // 是否显示通关弹窗
  showVictoryModal: boolean;
  
  // 页面路由
  currentPage: 'tower' | 'gallery' | 'achievements' | 'settings';
  
  // ============ 设置相关 ============
  settings: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    soundVolume: number;      // 0-100
    musicVolume: number;      // 0-100
    autoSave: boolean;
    showAnimations: boolean;
  };
  
  // ============ UI相关状态 ============
  // 国家视图
  focusedCountryId: string | null;
  
  // UI模态状态
  ui: {
    isStoryModalOpen: boolean;
    currentStoryType: 'character' | 'landmark' | null;
    currentStoryId: string | null;
    isCollectionOpen: boolean;
    isDailyOpen: boolean;
    isExplorationOpen: boolean;
    isAchievementOpen: boolean;
  };
  
  // ============ 动作 ============
  // 五大洲相关
  selectContinent: (continentId: ContinentId | null) => void;
  lightUpLocation: (continentId: ContinentId, locationId: string) => void;
  
  // 爬塔相关
  startTowerGame: () => void;
  updateMatch3: (updates: Partial<Match3State>) => void;
  advanceFloor: () => void;
  resetTower: () => void;
  clearFloor: (continentId: ContinentId, floor: number) => void;
  
  // 答题相关
  triggerQuiz: () => void;
  closeQuiz: () => void;
  showVictory: () => void;
  closeVictory: () => void;
  
  // 图鉴相关
  viewGallery: () => void;
  hideGallery: () => void;
  
  // 成就页面
  viewAchievements: () => void;
  
  // 设置页面
  viewSettings: () => void;
  updateSettings: (updates: Partial<GameState['settings']>) => void;
  resetAllData: () => void;
  
  // 角色解锁
  unlockCharacter: (characterId: string) => void;
  
  // 地标解锁
  unlockLandmark: (landmarkId: string) => void;
  
  // 成就通知
  dismissAchievementNotification: (id: string) => void;
  
  // 导航
  goBack: () => void;
}

// 创建8x8的消消乐棋盘
const createBoard = (): number[][] => {
  const board: number[][] = [];
  for (let i = 0; i < 8; i++) {
    board[i] = [];
    for (let j = 0; j < 8; j++) {
      board[i][j] = Math.floor(Math.random() * 6); // 6种颜色
    }
  }
  return board;
};

// 初始成就列表
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_collect', name: '初次邂逅', description: '收集第一个神话人物', icon: '🌟' },
  { id: 'first_landmark', name: '古迹寻踪', description: '收集第一个地标建筑', icon: '🏛️' },
  { id: 'collector_5', name: '初级收藏家', description: '收集5个角色', icon: '📦' },
  { id: 'collector_10', name: '资深收藏家', description: '收集10个角色', icon: '🎒' },
  { id: 'collector_20', name: '传说收藏家', description: '收集20个角色', icon: '💎' },
  { id: 'landmark_5', name: '建筑爱好者', description: '收集5个地标', icon: '🏠' },
  { id: 'landmark_10', name: '建筑大师', description: '收集10个地标', icon: '🏗️' },
  { id: 'tower_floor1', name: '初登塔楼', description: '通关任意大洲第1层', icon: '🏰' },
  { id: 'tower_floor5', name: '半途而立', description: '通关任意大洲第5层', icon: '🗼' },
  { id: 'tower_top', name: '登顶者', description: '通关任意大洲第10层', icon: '🏔️' },
  { id: 'world_explorer', name: '世界探索者', description: '在所有7个大洲都至少通关1层', icon: '🌍' },
  { id: 'myth_master', name: '神话大师', description: '收集所有人物和建筑', icon: '👑' },
  { id: 'match3_5', name: '消消乐新手', description: '完成5次消消乐关卡', icon: '🎮' },
  { id: 'match3_20', name: '消消乐达人', description: '完成20次消消乐关卡', icon: '🎯' },
  { id: 'score_10000', name: '万分选手', description: '单局消消乐得分超过10000', icon: '💰' },
  { id: 'scholar', name: '学识渊博', description: '连续答对5道题', icon: '📚' },
  // 东亚成就
  { id: 'east_asia_clear', name: '东方之珠', description: '通关东亚全部10层', icon: '🏯', hidden: true },
  { id: 'east_asia_5', name: '华夏初探', description: '通关东亚第5层', icon: '🐉' },
  // 南亚成就
  { id: 'south_asia_clear', name: '恒河明珠', description: '通关南亚全部10层', icon: '🛕', hidden: true },
  { id: 'south_asia_5', name: '梵天低语', description: '通关南亚第5层', icon: '🕉️' },
  // 中东成就
  { id: 'middle_east_clear', name: '沙漠先知', description: '通关中东全部10层', icon: '🏛️', hidden: true },
  { id: 'middle_east_5', name: '法老之眼', description: '通关中东第5层', icon: '👁️' },
  // 欧洲成就
  { id: 'europe_clear', name: '奥林匹斯荣光', description: '通关欧洲全部10层', icon: '🏰', hidden: true },
  { id: 'europe_5', name: '众神黄昏', description: '通关欧洲第5层', icon: '⚡' },
  // 非洲成就
  { id: 'africa_clear', name: '草原之魂', description: '通关非洲全部10层', icon: '🌍', hidden: true },
  { id: 'africa_5', name: '精灵低语', description: '通关非洲第5层', icon: '🦁' },
  // 南美成就
  { id: 'south_america_clear', name: '羽蛇传说', description: '通关南美全部10层', icon: '🌴', hidden: true },
  { id: 'south_america_5', name: '丛林密语', description: '通关南美第5层', icon: '🐍' },
  // 北美成就
  { id: 'north_america_clear', name: '图腾之灵', description: '通关北美全部10层', icon: '🦅', hidden: true },
  { id: 'north_america_5', name: '雷鸟展翅', description: '通关北美第5层', icon: '🪶' },
  // 全洲
  { id: 'all_clear', name: '全洲制霸', description: '通关所有大洲全部10层', icon: '⚔️', hidden: true },
];

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // 收集进度 - 初始状态
      collectedCharacters: [],
      collectedLandmarks: [],
      collectedCountries: [],
      unlockedHidden: [],
      
      // 答题状态 - 初始状态
      correctStreak: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      
      // 成就 - 初始状态
      achievements: INITIAL_ACHIEVEMENTS,
      achievementNotifications: [],
      
      // 统计 - 初始状态
      totalMatch3Games: 0,
      totalMatch3Score: 0,
      
      // 每日答题 - 初始状态
      lastDailyDate: null,
      dailyCompleted: false,
      
      // 探索游戏 - 初始状态
      explorationGamesPlayed: 0,

      // 爬塔消消乐 - 初始状态
      selectedContinent: null,
      continentProgress: {
        'east-asia': [],
        'south-asia': [],
        'middle-east': [],
        'europe': [],
        'africa': [],
        'south-america': [],
        'north-america': [],
      },
      maxClearedFloor: {
        'east-asia': 0,
        'south-asia': 0,
        'middle-east': 0,
        'europe': 0,
        'africa': 0,
        'south-america': 0,
        'north-america': 0,
      },
      currentTower: {
        floor: 1,
        isPlaying: false,
        match3: {
          board: createBoard(),
          score: 0,
          moves: 30,
          isProcessing: false,
        },
      },
      showQuizModal: false,
      showVictoryModal: false,
      currentPage: 'tower' as const,
      
      // 设置 - 初始状态
      settings: {
        soundEnabled: true,
        musicEnabled: true,
        soundVolume: 80,
        musicVolume: 60,
        autoSave: true,
        showAnimations: true,
      },

      // UI状态 - 初始状态
      focusedCountryId: null,
      ui: {
        isStoryModalOpen: false,
        currentStoryType: null,
        currentStoryId: null,
        isCollectionOpen: false,
        isDailyOpen: false,
        isExplorationOpen: false,
        isAchievementOpen: false,
      },

      // ============ 动作实现 ============
      selectContinent: (continentId) => set({ selectedContinent: continentId }),
      
      lightUpLocation: (continentId, locationId) => {
        const { continentProgress } = get();
        const current = continentProgress[continentId] || [];
        if (!current.includes(locationId)) {
          // 检查是否点亮3个，触发答题
          const newProgress = [...current, locationId];
          const shouldQuiz = newProgress.length % 3 === 0;
          
          set({
            continentProgress: {
              ...continentProgress,
              [continentId]: newProgress,
            },
            showQuizModal: shouldQuiz,
          });
        }
      },
      
      startTowerGame: () => {
        const { selectedContinent, maxClearedFloor } = get();
        const startFloor = selectedContinent ? Math.min((maxClearedFloor[selectedContinent] || 0) + 1, 10) : 1;
        set({
          currentTower: {
            floor: startFloor,
            isPlaying: true,
            match3: {
              board: createBoard(),
              score: 0,
              moves: 30,
              isProcessing: false,
            },
          },
        });
      },
      
      updateMatch3: (updates) => {
        const { currentTower } = get();
        set({
          currentTower: {
            ...currentTower,
            match3: {
              ...currentTower.match3,
              ...updates,
            },
          },
        });
      },
      
      advanceFloor: () => {
        const { currentTower } = get();
        if (currentTower.floor < 10) {
          set({
            currentTower: {
              ...currentTower,
              floor: currentTower.floor + 1,
              match3: {
                board: createBoard(),
                score: 0,
                moves: 30,
                isProcessing: false,
              },
            },
          });
        }
      },
      
      resetTower: () => {
        set({
          currentTower: {
            floor: 1,
            isPlaying: false,
            match3: {
              board: createBoard(),
              score: 0,
              moves: 30,
              isProcessing: false,
            },
          },
        });
      },
      
      clearFloor: (continentId, floor) => {
        const { maxClearedFloor, achievements, achievementNotifications } = get();
        const current = maxClearedFloor[continentId] || 0;
        if (floor <= current) return;
        
        const newMaxClearedFloor = { ...maxClearedFloor, [continentId]: floor };
        const newAchievements = [...achievements];
        const newNotifications = [...achievementNotifications];
        
        // 检查塔楼相关成就
        const tryUnlock = (id: string) => {
          const a = newAchievements.find(a => a.id === id);
          if (a && !a.unlockedAt) {
            a.unlockedAt = Date.now();
            newNotifications.push({ id: a.id, name: a.name, icon: a.icon, shown: false });
          }
        };
        
        if (floor >= 1) tryUnlock('tower_floor1');
        if (floor >= 5) tryUnlock('tower_floor5');
        if (floor >= 10) tryUnlock('tower_top');
        
        // 各地区5层成就
        const floor5Map: Record<string, string> = {
          'east-asia': 'east_asia_5',
          'south-asia': 'south_asia_5',
          'middle-east': 'middle_east_5',
          'europe': 'europe_5',
          'africa': 'africa_5',
          'south-america': 'south_america_5',
          'north-america': 'north_america_5',
        };
        if (floor >= 5 && floor5Map[continentId]) tryUnlock(floor5Map[continentId]);
        
        // 各地区全通关隐藏成就
        const clearMap: Record<string, string> = {
          'east-asia': 'east_asia_clear',
          'south-asia': 'south_asia_clear',
          'middle-east': 'middle_east_clear',
          'europe': 'europe_clear',
          'africa': 'africa_clear',
          'south-america': 'south_america_clear',
          'north-america': 'north_america_clear',
        };
        if (floor >= 10 && clearMap[continentId]) tryUnlock(clearMap[continentId]);
        
        // 全洲制霸隐藏成就
        if (Object.values(newMaxClearedFloor).every(v => v >= 10)) tryUnlock('all_clear');
        
        // 世界探索者：所有大洲至少通关1层
        if (Object.values(newMaxClearedFloor).every(v => v >= 1)) tryUnlock('world_explorer');
        
        set({ maxClearedFloor: newMaxClearedFloor, achievements: newAchievements, achievementNotifications: newNotifications });
      },
      
      triggerQuiz: () => set({ showQuizModal: true }),
      closeQuiz: () => set({ showQuizModal: false }),
      showVictory: () => set({ showVictoryModal: true }),
      closeVictory: () => set({ showVictoryModal: false }),
      viewGallery: () => set({ currentPage: 'gallery' }),
      hideGallery: () => set({ currentPage: 'tower' }),
      viewAchievements: () => set({ currentPage: 'achievements' }),
      
      viewSettings: () => set({ currentPage: 'settings' }),
      
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates },
      })),
      
      resetAllData: () => {
        localStorage.removeItem('mythic-echo-storage');
        window.location.reload();
      },
      unlockCharacter: (characterId) => {
        const { collectedCharacters, collectedLandmarks, achievements, achievementNotifications } = get();
        if (collectedCharacters.includes(characterId)) return;
        
        const newChars = [...collectedCharacters, characterId];
        const newAchievements = [...achievements];
        const newNotifications = [...achievementNotifications];
        
        const tryUnlock = (id: string) => {
          const a = newAchievements.find(a => a.id === id);
          if (a && !a.unlockedAt) {
            a.unlockedAt = Date.now();
            newNotifications.push({ id: a.id, name: a.name, icon: a.icon, shown: false });
          }
        };
        
        if (newChars.length === 1) tryUnlock('first_collect');
        if (newChars.length >= 5) tryUnlock('collector_5');
        if (newChars.length >= 10) tryUnlock('collector_10');
        if (newChars.length >= 20) tryUnlock('collector_20');
        
        // 神话大师：收集所有人物和建筑
        const totalChars = 35; // charactersData.length
        const totalLandmarks = 23; // landmarksData.length
        if (newChars.length >= totalChars && collectedLandmarks.length >= totalLandmarks) tryUnlock('myth_master');
        
        set({ collectedCharacters: newChars, achievements: newAchievements, achievementNotifications: newNotifications });
      },
      unlockLandmark: (landmarkId) => {
        const { collectedCharacters, collectedLandmarks, achievements, achievementNotifications } = get();
        if (collectedLandmarks.includes(landmarkId)) return;
        
        const newLandmarks = [...collectedLandmarks, landmarkId];
        const newAchievements = [...achievements];
        const newNotifications = [...achievementNotifications];
        
        const tryUnlock = (id: string) => {
          const a = newAchievements.find(a => a.id === id);
          if (a && !a.unlockedAt) {
            a.unlockedAt = Date.now();
            newNotifications.push({ id: a.id, name: a.name, icon: a.icon, shown: false });
          }
        };
        
        if (newLandmarks.length === 1) tryUnlock('first_landmark');
        if (newLandmarks.length >= 5) tryUnlock('landmark_5');
        if (newLandmarks.length >= 10) tryUnlock('landmark_10');
        
        // 神话大师
        const totalChars = 35;
        const totalLandmarks = 23;
        if (collectedCharacters.length >= totalChars && newLandmarks.length >= totalLandmarks) tryUnlock('myth_master');
        
        set({ collectedLandmarks: newLandmarks, achievements: newAchievements, achievementNotifications: newNotifications });
      },
      dismissAchievementNotification: (id) => {
        set({ achievementNotifications: get().achievementNotifications.map(n => n.id === id ? { ...n, shown: true } : n) });
      },
      goBack: () => set({ currentPage: 'tower', selectedContinent: null }),
    }),
    {
      name: 'mythic-echo-storage',
      version: 5, // 更新版本号（新增6个游戏组件，强制迁移）
      migrate: (persistedState: any) => {
        // 迁移旧版本数据
        if (persistedState.version === 1) {
          // 旧版本没有 continentProgress，需要初始化
          persistedState.state = {
            ...persistedState.state,
            continentProgress: {
              'east-asia': [],
              'south-asia': [],
              'middle-east': [],
              'europe': [],
              'africa': [],
              'south-america': [],
              'north-america': [],
            },
            maxClearedFloor: {
              'east-asia': 0,
              'south-asia': 0,
              'middle-east': 0,
              'europe': 0,
              'africa': 0,
              'south-america': 0,
              'north-america': 0,
            },
            selectedContinent: null,
            currentTower: {
              floor: 1,
              isPlaying: false,
              match3: {
                board: [],
                score: 0,
                moves: 30,
                isProcessing: false,
              },
            },
            showQuizModal: false,
          };
        }
        if (persistedState.version === 2) {
          // v2 没有 maxClearedFloor
          persistedState.state = {
            ...persistedState.state,
            maxClearedFloor: {
              'east-asia': 0,
              'south-asia': 0,
              'middle-east': 0,
              'europe': 0,
              'africa': 0,
              'south-america': 0,
              'north-america': 0,
            },
          };
        }
        if (persistedState.version <= 3) {
          // v3 没有 totalMatch3Games/totalMatch3Score，成就列表可能不全
          persistedState.state = {
            ...persistedState.state,
            totalMatch3Games: persistedState.state.totalMatch3Games || 0,
            totalMatch3Score: persistedState.state.totalMatch3Score || 0,
          };
        }
        // 确保所有7大洲字段都存在（防止旧数据缺少新大洲）
        const allContinents: ContinentId[] = ['east-asia', 'south-asia', 'middle-east', 'europe', 'africa', 'south-america', 'north-america'];
        const cp = persistedState.state.continentProgress || {};
        const mf = persistedState.state.maxClearedFloor || {};
        for (const c of allContinents) {
          if (!cp[c]) cp[c] = [];
          if (mf[c] === undefined) mf[c] = 0;
        }
        persistedState.state.continentProgress = cp;
        persistedState.state.maxClearedFloor = mf;
        // v4→v5: 重置可能导致崩溃的游戏状态
        if (persistedState.version <= 4) {
          persistedState.state.currentTower = {
            floor: 1,
            isPlaying: false,
            match3: {
              board: [],
              score: 0,
              moves: 30,
              isProcessing: false,
            },
          };
          persistedState.state.selectedContinent = null;
          persistedState.state.showVictoryModal = false;
          persistedState.state.showQuizModal = false;
        }
        persistedState.version = 5;
        return persistedState;
      },
      partialize: (state) => ({
        collectedCharacters: state.collectedCharacters,
        collectedLandmarks: state.collectedLandmarks,
        collectedCountries: state.collectedCountries,
        unlockedHidden: state.unlockedHidden,
        correctStreak: state.correctStreak,
        totalCorrect: state.totalCorrect,
        totalAnswered: state.totalAnswered,
        achievements: state.achievements,
        lastDailyDate: state.lastDailyDate,
        dailyCompleted: state.dailyCompleted,
        continentProgress: state.continentProgress,
        maxClearedFloor: state.maxClearedFloor,
        totalMatch3Games: state.totalMatch3Games,
        totalMatch3Score: state.totalMatch3Score,
        settings: state.settings,
      }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (error) {
            console.error('存储恢复失败，清除旧数据:', error);
            localStorage.removeItem('mythic-echo-storage');
            window.location.reload();
          }
        };
      },
    }
  )
);
