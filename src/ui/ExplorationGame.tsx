/**
 * 探索小游戏 - 重构后使用Action层
 */

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameEvents } from '@/hooks/useGameEvents';
import { completeExploration, closeExploration } from '@/actions/exploration';
import charactersData from '@/data/characters.json';

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const MATCH_TIME = 30;

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export function ExplorationGame() {
  const { execute } = useGameEvents();
  
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [cards, setCards] = useState<any[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(MATCH_TIME);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  
  const initGame = useCallback(() => {
    const shuffled = shuffleArray([...(charactersData as any[])]).slice(0, 8);
    const cardPairs = [...shuffled, ...shuffled].map((char, index) => ({
      id: index,
      pairId: char.id,
      icon: char.icon,
      name: char.name,
      matched: false,
    }));
    setCards(shuffleArray(cardPairs));
    setSelectedCards([]);
    setMatchedPairs(0);
    setTimeLeft(MATCH_TIME);
    setScore(0);
    setGameOver(false);
  }, []);
  
  const handleStartGame = () => {
    initGame();
    setGameStarted(true);
  };
  
  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { setGameOver(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameStarted, gameOver]);
  
  useEffect(() => {
    if (selectedCards.length !== 2) return;
    
    const [first, second] = selectedCards;
    const firstCard = cards[first];
    const secondCard = cards[second];
    
    if (firstCard.pairId === secondCard.pairId) {
      setTimeout(() => {
        setCards(prev => prev.map((card, i) => i === first || i === second ? { ...card, matched: true } : card));
        setMatchedPairs(prev => {
          const newPairs = prev + 1;
          setScore(s => s + 100 + timeLeft * 2);
          if (newPairs === 8) { setGameOver(true); setScore(s => s + 500); }
          return newPairs;
        });
        setSelectedCards([]);
      }, 300);
    } else {
      setTimeout(() => setSelectedCards([]), 800);
    }
  }, [selectedCards, cards, timeLeft]);
  
  const handleCardClick = (index: number) => {
    if (gameOver || cards[index].matched || selectedCards.includes(index) || selectedCards.length >= 2) return;
    setSelectedCards(prev => [...prev, index]);
  };
  
  const handleHint = () => {
    if (showHint || matchedPairs === 8) return;
    setShowHint(true);
    setTimeout(() => setShowHint(false), 1500);
  };
  
  const handleGoBack = () => {
    execute((state) => closeExploration(state));
  };
  
  const handleFinish = () => {
    execute((state) => completeExploration(score, state));
  };
  
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-30 bg-mythic-dark overflow-y-auto">
      <div className="sticky top-0 z-10 p-4 bg-mythic-dark/95 backdrop-blur-lg border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleGoBack} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
              <BackIcon />
            </button>
            <h1 className="text-xl font-bold text-white">探索游戏</h1>
          </div>
          {gameStarted && !gameOver && (
            <div className="flex items-center gap-4">
              <div className={`px-4 py-2 rounded-full ${timeLeft <= 10 ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white'}`}>{timeLeft}s</div>
              <div className="px-4 py-2 rounded-full bg-mythic-gold/20 text-mythic-gold">{score}分</div>
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4 max-w-md mx-auto">
        {!gameStarted ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
            <span className="text-8xl">🎮</span>
            <h2 className="text-2xl font-bold text-white mt-6 mb-4">神话连连看</h2>
            <p className="text-white/60 mb-8">在规定时间内匹配所有神话角色图案，考验你的记忆力！</p>
            <div className="bg-white/5 rounded-xl p-4 mb-8 text-left">
              <h3 className="text-white font-medium mb-2">游戏规则</h3>
              <ul className="text-sm text-white/60 space-y-2">
                <li>• 4x4 网格中藏有8对神话角色图标</li>
                <li>• 点击翻开两张卡片</li>
                <li>• 图标相同则配对成功</li>
                <li>• 在 30 秒内完成所有配对</li>
              </ul>
            </div>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleStartGame} className="w-full py-4 rounded-xl bg-gradient-to-r from-mythic-gold to-yellow-500 text-mythic-dark font-bold text-lg">
              开始游戏
            </motion.button>
          </motion.div>
        ) : gameOver ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
            <span className="text-6xl">{matchedPairs === 8 ? '🏆' : '⏰'}</span>
            <h2 className="text-2xl font-bold text-white mt-4 mb-2">{matchedPairs === 8 ? '太棒了！' : '时间到！'}</h2>
            <p className="text-white/60 mb-6">{matchedPairs === 8 ? '你成功配对了所有角色！' : `完成了 ${matchedPairs} / 8 对`}</p>
            <div className="bg-white/5 rounded-xl p-6 mb-6">
              <div className="text-4xl font-bold text-mythic-gold mb-2">{score}</div>
              <p className="text-white/60">最终得分</p>
            </div>
            <div className="space-y-3">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleStartGame} className="w-full py-4 rounded-xl bg-gradient-to-r from-mythic-gold to-yellow-500 text-mythic-dark font-bold">
                再玩一次
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleFinish} className="w-full py-3 rounded-xl bg-white/10 text-white">
                返回
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <div className="py-4">
            <div className="flex justify-center gap-2 mb-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={`w-3 h-3 rounded-full transition-colors ${i < matchedPairs ? 'bg-mythic-gold' : 'bg-white/20'}`} />
              ))}
            </div>
            <div className="flex justify-center mb-4">
              <button onClick={handleHint} disabled={showHint} className="px-4 py-2 rounded-full bg-white/10 text-white/80 text-sm hover:bg-white/20 transition-colors disabled:opacity-50">
                💡 提示
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {cards.map((card, index) => {
                const isSelected = selectedCards.includes(index);
                const isRevealed = isSelected || card.matched || showHint;
                
                return (
                  <motion.button
                    key={card.id}
                    whileHover={!card.matched && !isSelected ? { scale: 1.05 } : {}}
                    whileTap={!card.matched && !isSelected ? { scale: 0.95 } : {}}
                    onClick={() => handleCardClick(index)}
                    className={`aspect-square rounded-xl flex items-center justify-center text-3xl transition-all ${
                      card.matched ? 'bg-mythic-gold/20' : isSelected ? 'bg-mythic-gold/30 ring-2 ring-mythic-gold' : 'bg-white/10 hover:bg-white/15'
                    }`}
                  >
                    {isRevealed ? card.icon : '?'}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ExplorationGame;
