/**
 * 打妖怪游戏 - 非洲
 * 限时点击从地洞冒出的妖怪，打中得分
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from '../VictoryModal';

interface Mole {
  id: number;
  row: number;
  col: number;
  type: 'good' | 'bad';
  symbol: string;
  active: boolean;
  hit: boolean;
}

const GOOD_SYMBOLS = ['🦁', '🐘', '🦅', '🐒', '🦒'];
const BAD_SYMBOLS = ['👹', '💀', '🐍', '🦂', '👿'];

const ROWS = 3;
const COLS = 3;

export default function WhackMonster() {
  const {
    currentTower,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const floor = currentTower.floor;
  const gameTime = 20 + Math.min(floor * 2, 20); // 20-40秒
  const targetScore = 5 + floor * 3; // 通关所需分数
  const spawnInterval = Math.max(400, 1200 - floor * 80); // 出现间隔越来越短

  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(gameTime);
  const [moles, setMoles] = useState<Mole[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hitEffects, setHitEffects] = useState<{ id: number; text: string; x: number; y: number }[]>([]);
  const moleIdRef = useRef(0);
  const effectIdRef = useRef(0);

  // 倒计时
  useEffect(() => {
    if (!isPlaying || isComplete) return;
    if (timeLeft <= 0) {
      setIsPlaying(false);
      if (score >= targetScore) {
        handleVictory();
      }
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isPlaying, isComplete, score]);

  // 生成妖怪
  useEffect(() => {
    if (!isPlaying || isComplete) return;
    const interval = setInterval(() => {
      const row = Math.floor(Math.random() * ROWS);
      const col = Math.floor(Math.random() * COLS);
      const isGood = Math.random() > 0.3;
      const id = moleIdRef.current++;
      const newMole: Mole = {
        id,
        row,
        col,
        type: isGood ? 'good' : 'bad',
        symbol: isGood
          ? GOOD_SYMBOLS[Math.floor(Math.random() * GOOD_SYMBOLS.length)]
          : BAD_SYMBOLS[Math.floor(Math.random() * BAD_SYMBOLS.length)],
        active: true,
        hit: false,
      };

      setMoles(prev => [...prev, newMole]);

      // 自动消失
      setTimeout(() => {
        setMoles(prev => prev.filter(m => m.id !== id));
      }, spawnInterval);
    }, spawnInterval);

    return () => clearInterval(interval);
  }, [isPlaying, isComplete, spawnInterval]);

  const handleVictory = useCallback(() => {
    setIsComplete(true);
    const regionCountryIds = selectedContinent ? (REGION_COUNTRIES[selectedContinent as keyof typeof REGION_COUNTRIES] || []) : [];
    const regionCountries = (countriesData as any[]).filter((c: any) => regionCountryIds.includes(c.id));
    const regionCharIds = regionCountries.flatMap((c: any) => c.characterIds || []);
    const regionLmkIds = regionCountries.flatMap((c: any) => c.landmarkIds || []);
    const regionCharacters = (charactersData as any[]).filter((c: any) => regionCharIds.includes(c.id));
    const regionLandmarks = (landmarksData as any[]).filter((l: any) => regionLmkIds.includes(l.id));

    const levelCharacter = regionCharacters[floor - 1];
    if (levelCharacter) unlockCharacter(levelCharacter.id);
    if (floor % 2 === 0) {
      const levelLandmark = regionLandmarks[Math.floor(floor / 2) - 1];
      if (levelLandmark) unlockLandmark(levelLandmark.id);
    }
    if (levelCharacter?.relatedLandmark) unlockLandmark(levelCharacter.relatedLandmark);

    if (selectedContinent) {
      lightUpLocation(selectedContinent, `floor-${floor}`);
      clearFloor(selectedContinent, floor);
    }

    const state = useGameStore.getState();
    useGameStore.setState({ totalMatch3Games: (state.totalMatch3Games || 0) + 1 });
    setTimeout(() => useGameStore.getState().showVictory(), 500);
  }, [floor, selectedContinent, unlockCharacter, unlockLandmark, lightUpLocation, clearFloor]);

  const handleWhack = useCallback((mole: Mole, rowIndex: number, colIndex: number) => {
    if (!mole.active || mole.hit || !isPlaying) return;

    const points = mole.type === 'good' ? 1 : -1;
    const newScore = score + points;
    setScore(Math.max(0, newScore));
    setMoles(prev => prev.map(m => m.id === mole.id ? { ...m, hit: true } : m));

    // 打击效果
    const effectId = effectIdRef.current++;
    const text = mole.type === 'good' ? `+1` : `-1`;
    setHitEffects(prev => [...prev, { id: effectId, text, x: colIndex * 90 + 40, y: rowIndex * 90 }]);
    setTimeout(() => setHitEffects(prev => prev.filter(e => e.id !== effectId)), 600);

    // 检查胜利
    if (newScore >= targetScore) {
      setIsPlaying(false);
      handleVictory();
    }
  }, [score, isPlaying, targetScore, handleVictory]);

  const failed = !isPlaying && !isComplete && score < targetScore;

  const getMoleAt = (row: number, col: number) =>
    moles.find(m => m.row === row && m.col === col && m.active && !m.hit);

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <VictoryModal />

      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🦁 第 {floor} 层</div>
        <div className={`text-sm font-bold ${score >= targetScore ? 'text-green-400' : 'text-yellow-400'}`}>
          🎯 {score}/{targetScore}
        </div>
        <div className={`text-sm ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
          ⏱️ {timeLeft}s
        </div>
      </div>

      {/* 进度条 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">得分</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 bg-amber-400"
              style={{ width: `${Math.min((score / targetScore) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 游戏区域 */}
      <div className="relative">
        <div className="grid gap-2 p-3 bg-gray-800 rounded-xl shadow-xl"
          style={{ gridTemplateColumns: `repeat(${COLS}, 80px)` }}
        >
          {Array.from({ length: ROWS * COLS }, (_, idx) => {
            const row = Math.floor(idx / COLS);
            const col = idx % COLS;
            const mole = getMoleAt(row, col);

            return (
              <button
                key={idx}
                onClick={() => mole && handleWhack(mole, row, col)}
                className={`
                  w-20 h-20 rounded-lg flex items-center justify-center text-3xl transition-all duration-100
                  ${mole
                    ? mole.type === 'good'
                      ? 'bg-amber-700/50 border-2 border-amber-400/60 hover:scale-110 active:scale-90 cursor-pointer'
                      : 'bg-red-900/50 border-2 border-red-400/60 hover:scale-110 active:scale-90 cursor-pointer'
                    : 'bg-gray-700/30 border-2 border-gray-600/40'
                  }
                `}
                style={mole ? { animation: 'matchPulse 0.3s ease-in-out' } : undefined}
              >
                {mole ? mole.symbol : <span className="text-gray-600 text-lg">🕳️</span>}
              </button>
            );
          })}
        </div>

        {/* 打击飘字 */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {hitEffects.map(e => (
            <div
              key={e.id}
              className="absolute font-bold text-lg animate-floatUp"
              style={{
                left: e.x,
                top: e.y,
                color: e.text === '+1' ? '#4ade80' : '#f87171',
                textShadow: '0 1px 3px rgba(0,0,0,0.8)',
              }}
            >
              {e.text}
            </div>
          ))}
        </div>
      </div>

      {/* 提示 */}
      <div className="text-xs text-gray-400 flex gap-3">
        <span>✅ 打灵兽 +1</span>
        <span>❌ 打妖怪 -1</span>
      </div>

      {failed && (
        <div className="text-center">
          <p className="text-red-400 font-bold mb-2">❌ 得分不足 {targetScore}！</p>
          <button
            onClick={() => { setScore(0); setTimeLeft(gameTime); setMoles([]); setIsPlaying(true); setIsComplete(false); }}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-bold transition-colors"
          >
            🔄 重新挑战
          </button>
        </div>
      )}

      <div className="text-gray-400 text-xs text-center">
        {isComplete ? '🎉 通关成功！' : '点击灵兽得分，避开妖怪！'}
      </div>
    </div>
  );
}
