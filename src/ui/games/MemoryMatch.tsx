/**
 * 记忆翻牌游戏 - 南亚
 * 翻开卡牌配对神话人物/建筑，配对成功解锁图鉴
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from '../VictoryModal';

// 卡牌类型
interface Card {
  id: number;
  pairId: string;
  symbol: string;
  name: string;
  type: 'character' | 'landmark';
  flipped: boolean;
  matched: boolean;
}

const createCards = (floor: number): Card[] => {
  // 根据层数决定配对数：4对(1-3层), 6对(4-6层), 8对(7-10层)
  const pairCount = floor <= 3 ? 4 : floor <= 6 ? 6 : 8;
  const symbols = ['🕉️', '🛕', '🪷', '📿', '🐘', '🎭', '🔥', '🌺'];
  const names = ['梵天', '毗湿奴', '湿婆', '甘尼萨', '恒河', '卡朱拉霍', '轮回', '莲花'];

  const cards: Card[] = [];
  for (let i = 0; i < pairCount; i++) {
    const isChar = i < Math.ceil(pairCount / 2);
    const cardData: Omit<Card, 'id' | 'flipped' | 'matched'> = {
      pairId: `pair-${i}`,
      symbol: symbols[i % symbols.length],
      name: names[i % names.length],
      type: isChar ? 'character' : 'landmark',
    };
    // 两张相同的卡
    cards.push({ ...cardData, id: i * 2, flipped: false, matched: false });
    cards.push({ ...cardData, id: i * 2 + 1, flipped: false, matched: false });
  }
  // 洗牌
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
};

export default function MemoryMatch() {
  const {
    currentTower,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const floor = currentTower.floor;
  const [cards, setCards] = useState<Card[]>(() => createCards(floor));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const totalPairs = floor <= 3 ? 4 : floor <= 6 ? 6 : 8;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (currentTower.isPlaying) {
      setCards(createCards(floor));
      setFlippedIds([]);
      setMoves(0);
      setMatchCount(0);
      setIsComplete(false);
    }
  }, [floor, currentTower.isPlaying]);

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
    const newTotalGames = (state.totalMatch3Games || 0) + 1;
    useGameStore.setState({ totalMatch3Games: newTotalGames });

    setTimeout(() => useGameStore.getState().showVictory(), 500);
  }, [floor, selectedContinent, unlockCharacter, unlockLandmark, lightUpLocation, clearFloor]);

  const handleFlip = useCallback((id: number) => {
    if (isChecking) return;
    const card = cards.find(c => c.id === id);
    if (!card || card.flipped || card.matched) return;
    if (flippedIds.includes(id)) return;

    const newFlipped = [...flippedIds, id];
    setFlippedIds(newFlipped);
    setCards(prev => prev.map(c => c.id === id ? { ...c, flipped: true } : c));

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setIsChecking(true);
      const [firstId, secondId] = newFlipped;
      const first = cards.find(c => c.id === firstId)!;
      const second = cards.find(c => c.id === secondId)!;

      if (first.pairId === second.pairId) {
        // 配对成功
        timerRef.current = window.setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.pairId === first.pairId ? { ...c, matched: true } : c
          ));
          setFlippedIds([]);
          setIsChecking(false);
          setMatchCount(mc => {
            const newMc = mc + 1;
            if (newMc >= totalPairs) {
              handleVictory();
            }
            return newMc;
          });
        }, 400);
      } else {
        // 配对失败，翻回
        timerRef.current = window.setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
          ));
          setFlippedIds([]);
          setIsChecking(false);
        }, 800);
      }
    }
  }, [cards, flippedIds, isChecking, totalPairs, handleVictory]);

  const maxMoves = totalPairs * 3;
  const failed = moves >= maxMoves && !isComplete;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <VictoryModal />

      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🛕 第 {floor} 层</div>
        <div className="text-white text-sm">🦶 {moves}/{maxMoves} 步</div>
        <div className="text-yellow-400 text-sm">✅ {matchCount}/{totalPairs}</div>
      </div>

      {/* 进度条 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">配对</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 bg-orange-400"
              style={{ width: `${(matchCount / totalPairs) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-400">{matchCount}/{totalPairs}</span>
        </div>
      </div>

      {/* 卡牌网格 */}
      <div className="grid gap-2 p-3 bg-gray-800 rounded-xl shadow-xl"
        style={{ gridTemplateColumns: `repeat(${totalPairs <= 4 ? 4 : 4}, 72px)` }}
      >
        {cards.map(card => (
          <button
            key={card.id}
            onClick={() => handleFlip(card.id)}
            disabled={card.flipped || card.matched || isComplete || failed}
            className={`
              w-[72px] h-[90px] rounded-lg font-bold text-2xl relative transition-all duration-300
              ${card.matched
                ? 'bg-green-700/50 border-2 border-green-400/50 scale-95 opacity-70'
                : card.flipped
                  ? 'bg-gradient-to-br from-amber-800/60 to-orange-900/60 border-2 border-amber-400/60'
                  : 'bg-gradient-to-br from-indigo-700/60 to-purple-800/60 border-2 border-indigo-400/40 hover:border-indigo-300/60 hover:scale-105 active:scale-95 cursor-pointer'
              }
            `}
          >
            {card.flipped || card.matched ? (
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-3xl">{card.symbol}</span>
                <span className="text-[9px] text-gray-300 truncate max-w-[64px]">{card.name}</span>
              </div>
            ) : (
              <span className="text-2xl">🔮</span>
            )}
          </button>
        ))}
      </div>

      {/* 失败提示 */}
      {failed && (
        <div className="text-center">
          <p className="text-red-400 font-bold mb-2">❌ 步数用尽！</p>
          <button
            onClick={() => {
              setCards(createCards(floor));
              setFlippedIds([]);
              setMoves(0);
              setMatchCount(0);
              setIsComplete(false);
            }}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-bold transition-colors"
          >
            🔄 重新挑战
          </button>
        </div>
      )}

      <div className="text-gray-400 text-xs text-center">
        {isComplete ? '🎉 配对完成！' : '翻开两张相同的卡牌进行配对'}
      </div>
    </div>
  );
}
