/**
 * 主界面 - 重构后使用Action层
 */

import { motion } from 'framer-motion';
import { useUIStore } from '@/store/uiStore';
import { useGameStore } from '@/store/gameStore';
import { useGameEvents } from '@/hooks/useGameEvents';
import { openCollection } from '@/actions/collection';
import { openDaily as openDailyAction } from '@/actions/daily';
import { openExploration as openExplorationAction } from '@/actions/exploration';
import EarthScene from '@/3d/EarthScene';

const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const AchievementIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

function TopBar() {
  const { execute } = useGameEvents();
  
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const achievements = useGameStore((s) => s.achievements);
  
  const collectedCharacters = useGameStore((s) => s.collectedCharacters);
  const collectedLandmarks = useGameStore((s) => s.collectedLandmarks);
  
  const progress = {
    total: collectedCharacters.length + collectedLandmarks.length,
    max: 35 + 23,
  };
  const progressPercent = Math.round((progress.total / progress.max) * 100);
  
  const unlockedAchievements = achievements.filter(a => a.unlockedAt).length;
  
  const handleOpenAchievement = () => {
    // 通过事件系统打开
  };
  
  return (
    <motion.div
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="absolute top-0 left-0 right-0 z-20 p-4 flex items-center justify-between"
    >
      <button
        onClick={toggleSidebar}
        className="w-10 h-10 rounded-full bg-mythic-earth/80 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-white hover:bg-mythic-earth transition-colors"
      >
        <MenuIcon />
      </button>
      
      <div className="text-center">
        <h1 className="mythic-title text-xl font-bold tracking-wide">神话回响</h1>
        <p className="text-xs text-white/60">Mythic Echo</p>
      </div>
      
      <div className="flex items-center gap-3">
        <button
          onClick={handleOpenAchievement}
          className="relative w-10 h-10 rounded-full bg-mythic-earth/80 backdrop-blur-md flex items-center justify-center text-white/80 hover:text-mythic-gold transition-colors"
        >
          <AchievementIcon />
          {unlockedAchievements > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-mythic-gold rounded-full text-xs text-mythic-dark flex items-center justify-center font-bold">
              {unlockedAchievements}
            </span>
          )}
        </button>
        
        <button
          onClick={() => execute((state) => openCollection(state))}
          className="relative w-12 h-12 rounded-full bg-mythic-earth/80 backdrop-blur-md flex items-center justify-center hover:ring-2 hover:ring-mythic-gold/50 transition-all"
        >
          <svg className="w-10 h-10 -rotate-90">
            <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
            <circle
              cx="20" cy="20" r="16"
              fill="none"
              stroke="url(#progressGradient)"
              strokeWidth="3"
              strokeDasharray={`${progressPercent} 100`}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#FFD700" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute text-xs font-medium">{progressPercent}%</span>
        </button>
      </div>
    </motion.div>
  );
}

function Sidebar() {
  const { execute } = useGameEvents();
  
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  
  if (!sidebarOpen) return null;
  
  const menuItems = [
    { 
      id: 'collection', 
      label: '图鉴', 
      icon: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      action: () => execute((state) => openCollection(state)),
    },
    { 
      id: 'daily', 
      label: '每日答题', 
      icon: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      action: () => execute((state) => openDailyAction(state)),
    },
    { 
      id: 'exploration', 
      label: '探索游戏', 
      icon: () => (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      action: () => execute((state) => openExplorationAction(state)),
    },
  ];
  
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={toggleSidebar}
        className="fixed inset-0 bg-black/50 z-30"
      />
      
      <motion.div
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        exit={{ x: -280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed left-0 top-0 bottom-0 w-64 bg-mythic-dark/95 backdrop-blur-lg z-40 border-r border-white/10 pt-20"
      >
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.action();
                toggleSidebar();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors"
            >
              <item.icon />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="absolute bottom-8 left-0 right-0 px-4 text-center text-xs text-white/40">
          <p>神话回响 v1.0</p>
          <p className="mt-1">在传说中寻找答案</p>
        </div>
      </motion.div>
    </>
  );
}

function BottomHint() {
  const currentView = useUIStore((s) => s.currentView);
  
  if (currentView !== 'earth') return null;
  
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
    >
      <div className="px-6 py-3 rounded-full bg-mythic-earth/60 backdrop-blur-md border border-white/10">
        <p className="text-sm text-white/70 text-center">
          拖动旋转地球 · 点击光点探索
        </p>
      </div>
    </motion.div>
  );
}

export function EarthPage() {
  return (
    <div className="relative w-full h-full bg-mythic-dark overflow-hidden">
      <EarthScene />
      <div className="ui-layer">
        <TopBar />
        <BottomHint />
        <Sidebar />
      </div>
    </div>
  );
}

export default EarthPage;
