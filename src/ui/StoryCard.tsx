/**
 * 故事阅读卡片 - 重构后使用Action层
 */

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useGameEvents } from '@/hooks/useGameEvents';
import { closeStoryCard, collectCharacter, collectLandmark } from '@/actions/collect';
import charactersData from '@/data/characters.json';
import landmarksData from '@/data/landmarks.json';

const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const CollectedIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
  </svg>
);

export function StoryCard() {
  const { execute } = useGameEvents();
  
  const isStoryModalOpen = useGameStore((s) => s.ui.isStoryModalOpen);
  const currentStoryType = useGameStore((s) => s.ui.currentStoryType);
  const currentStoryId = useGameStore((s) => s.ui.currentStoryId);
  const collectedCharacters = useGameStore((s) => s.collectedCharacters);
  const collectedLandmarks = useGameStore((s) => s.collectedLandmarks);
  
  const [isCollecting, setIsCollecting] = useState(false);
  
  const content = useMemo(() => {
    if (currentStoryType === 'character' && currentStoryId) {
      return (charactersData as any[]).find(c => c.id === currentStoryId);
    }
    if (currentStoryType === 'landmark' && currentStoryId) {
      return (landmarksData as any[]).find(l => l.id === currentStoryId);
    }
    return null;
  }, [currentStoryType, currentStoryId]);
  
  const isCharacter = currentStoryType === 'character';
  const isCollected = useMemo(() => {
    if (!currentStoryId) return false;
    if (isCharacter) return collectedCharacters.includes(currentStoryId);
    return collectedLandmarks.includes(currentStoryId);
  }, [currentStoryId, isCharacter, collectedCharacters, collectedLandmarks]);
  
  const handleCollect = () => {
    if (isCollected || isCollecting || !currentStoryId) return;
    
    setIsCollecting(true);
    
    setTimeout(() => {
      if (isCharacter) {
        execute((state) => collectCharacter(currentStoryId, state));
      } else {
        execute((state) => collectLandmark(currentStoryId, state));
      }
      setIsCollecting(false);
    }, 600);
  };
  
  const handleClose = () => {
    execute((state) => closeStoryCard(state));
  };
  
  return (
    <AnimatePresence>
      {isStoryModalOpen && content && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[85vh] rounded-3xl overflow-hidden bg-mythic-earth"
          >
            {/* 头部 */}
            <div className="relative h-48 bg-gradient-to-br from-mythic-gold/20 to-transparent flex items-center justify-center">
              <span className="absolute text-32 opacity-20">{content.icon}</span>
              <motion.span
                animate={isCollecting ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
                transition={{ duration: 0.6 }}
                className="relative text-8xl z-10"
              >
                {content.icon}
              </motion.span>
              
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/30 flex items-center justify-center text-white/80 hover:text-white transition-colors"
              >
                <CloseIcon />
              </button>
              
              <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/30 text-xs text-white/80">
                {isCharacter ? '神话人物' : '传奇建筑'}
              </div>
              
              {isCollected && (
                <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-mythic-gold text-mythic-dark text-sm font-medium flex items-center gap-1">
                  <CollectedIcon />
                  已收集
                </div>
              )}
            </div>
            
            {/* 内容 */}
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 16rem)' }}>
              <h2 className="text-2xl font-bold text-white mb-2">{content.name}</h2>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {(content.tags || content.categories || []).map((tag: string, i: number) => (
                  <span key={i} className="px-2 py-1 rounded-full bg-white/10 text-xs text-white/70">
                    {tag}
                  </span>
                ))}
              </div>
              
              <p className="text-white/80 leading-relaxed whitespace-pre-wrap">
                {content.story || content.description || '内容待撰写...'}
              </p>
            </div>
            
            {/* 底部按钮 */}
            <div className="p-4 border-t border-white/10">
              <motion.button
                whileHover={{ scale: isCollected ? 1 : 1.02 }}
                whileTap={{ scale: isCollected ? 1 : 0.98 }}
                onClick={handleCollect}
                disabled={isCollected}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                  isCollected
                    ? 'bg-mythic-gold/20 text-mythic-gold cursor-default'
                    : 'bg-gradient-to-r from-mythic-gold to-yellow-500 text-mythic-dark hover:shadow-lg hover:shadow-mythic-gold/30'
                }`}
              >
                {isCollected ? (
                  <><CollectedIcon /> 已收集到图鉴</>
                ) : isCollecting ? (
                  <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 0.3, repeat: Infinity }}>
                    收集ing...
                  </motion.span>
                ) : (
                  <>收集到图鉴</>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default StoryCard;
