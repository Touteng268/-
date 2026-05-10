/**
 * 神话回响 - 主应用组件
 * 使用分层架构
 */

import { AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

// 页面组件
import TowerPage from '@/ui/TowerPage';
import CharacterGallery from '@/ui/CharacterGallery';
import AchievementsPage from '@/ui/AchievementsPage';
import SettingsPage from '@/ui/SettingsPage';
import StoryCard from '@/ui/StoryCard';
import QuizModal from '@/ui/QuizModal';

function App() {
  const { currentPage } = useGameStore();

  return (
    <div className="w-full h-screen bg-mythic-dark overflow-y-auto">
      {/* 页面路由 */}
      <AnimatePresence mode="wait">
        {currentPage === 'tower' && <TowerPage key="tower" />}
        {currentPage === 'gallery' && <CharacterGallery key="gallery" />}
        {currentPage === 'achievements' && <AchievementsPage key="achievements" />}
        {currentPage === 'settings' && <SettingsPage key="settings" />}
      </AnimatePresence>
      
      {/* 全局模态框 */}
      <StoryCard />
      
      {/* 答题弹窗 */}
      <QuizModal />
      
      {/* 成就通知 */}
      <AchievementNotification />
      
      {/* 底部导航栏 */}
      <BottomNav />
    </div>
  );
}

// 成就解锁通知
function AchievementNotification() {
  const { achievementNotifications, dismissAchievementNotification } = useGameStore();
  const unseen = achievementNotifications.filter(n => !n.shown);

  if (unseen.length === 0) return null;

  const latest = unseen[0];

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-bounce"
      onClick={() => dismissAchievementNotification(latest.id)}
    >
      <div className="bg-gradient-to-r from-yellow-600 to-amber-600 text-black px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 cursor-pointer hover:scale-105 transition-transform">
        <span className="text-2xl">{latest.icon}</span>
        <div>
          <div className="text-xs font-bold opacity-70">🏆 成就解锁!</div>
          <div className="font-bold">{latest.name}</div>
        </div>
        <span className="text-lg ml-2 opacity-50">✕</span>
      </div>
    </div>
  );
}

// 底部导航栏
function BottomNav() {
  const { currentPage, viewGallery } = useGameStore();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur border-t border-gray-700 p-2 z-40">
      <div className="flex justify-around items-center max-w-md mx-auto">
        <NavButton 
          icon="🏠" 
          label="首页" 
          isActive={currentPage === 'tower'} 
          onClick={() => useGameStore.getState().goBack()}
        />
        <NavButton 
          icon="📚" 
          label="图鉴" 
          isActive={currentPage === 'gallery'} 
          onClick={viewGallery}
        />
        <NavButton 
          icon="🏆" 
          label="成就" 
          isActive={currentPage === 'achievements'}
          onClick={() => useGameStore.getState().viewAchievements()}
        />
        <NavButton icon="⚙️" label="设置" isActive={currentPage === 'settings'} onClick={() => useGameStore.getState().viewSettings()} />
      </div>
    </div>
  );
}

function NavButton({ icon, label, isActive, badge, onClick }: { icon: string; label: string; isActive: boolean; badge?: string; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`relative flex flex-col items-center p-2 rounded-lg transition-colors ${isActive ? 'text-yellow-400' : 'text-gray-400 hover:text-white'}`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-xs mt-1">{label}</span>
      {badge && (
        <span className="absolute -top-0.5 right-0.5 bg-yellow-500 text-black text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">
          {badge.length > 2 ? '★' : badge}
        </span>
      )}
    </button>
  );
}

export default App;
