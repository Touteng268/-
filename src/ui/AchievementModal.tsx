/**
 * 成就模态框
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/store/uiStore';
import { useGameStore } from '@/store/gameStore';

const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export function AchievementModal() {
  const { achievementModalOpen, closeAchievementModal } = useUIStore();
  const { achievements } = useGameStore();
  
  const unlockedCount = achievements.filter(a => a.unlockedAt).length;
  
  return (
    <AnimatePresence>
      {achievementModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={closeAchievementModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[80vh] rounded-3xl overflow-hidden bg-mythic-earth"
          >
            {/* 头部 */}
            <div className="relative p-6 bg-gradient-to-r from-mythic-gold/20 to-yellow-600/20 border-b border-white/10">
              <button
                onClick={closeAchievementModal}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
              >
                <CloseIcon />
              </button>
              
              <div className="text-center">
                <span className="text-5xl">🏆</span>
                <h2 className="text-xl font-bold text-white mt-2">成就</h2>
                <p className="text-white/60 text-sm mt-1">
                  已解锁 {unlockedCount} / {achievements.length}
                </p>
              </div>
            </div>
            
            {/* 成就列表 */}
            <div className="p-4 space-y-3 overflow-y-auto" style={{ maxHeight: 'calc(80vh - 160px)' }}>
              {achievements.map((achievement, index) => {
                const isUnlocked = !!achievement.unlockedAt;
                
                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-xl flex items-center gap-4 transition-all ${
                      isUnlocked
                        ? 'bg-mythic-gold/10 border border-mythic-gold/20'
                        : 'bg-white/5 opacity-60'
                    }`}
                  >
                    {/* 图标 */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                      isUnlocked ? 'bg-mythic-gold/20' : 'bg-white/10'
                    }`}>
                      {isUnlocked ? achievement.icon : '🔒'}
                    </div>
                    
                    {/* 信息 */}
                    <div className="flex-1">
                      <h3 className={`font-medium ${isUnlocked ? 'text-white' : 'text-white/60'}`}>
                        {achievement.name}
                      </h3>
                      <p className="text-sm text-white/50">{achievement.description}</p>
                    </div>
                    
                    {/* 状态 */}
                    {isUnlocked && (
                      <div className="text-mythic-gold">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AchievementModal;
