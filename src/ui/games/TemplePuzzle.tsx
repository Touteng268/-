/**
 * 神庙拼图游戏 - 欧洲
 * 3×3滑动拼图，将打乱的方块拼回原样
 */

import { useState, useEffect, useCallback } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from '../VictoryModal';

const GRID = 3;
const TOTAL = GRID * GRID;

const PUZZLE_SYMBOLS = ['🏛️', '⚡', '🦉', '🔮', '⛰️', '🛡️', '🌳', '⚔️'];

const shufflePuzzle = (floor: number): number[] => {
  const arr: number[] = [];
  for (let i = 1; i < TOTAL; i++) arr.push(i);
  arr.push(0);
  let emptyIdx = TOTAL - 1;
  const moveCount = 20 + floor * 10;
  for (let i = 0; i < moveCount; i++) {
    const row = Math.floor(emptyIdx / GRID);
    const col = emptyIdx % GRID;
    const neighbors: number[] = [];
    if (row > 0) neighbors.push(emptyIdx - GRID);
    if (row < GRID - 1) neighbors.push(emptyIdx + GRID);
    if (col > 0) neighbors.push(emptyIdx - 1);
    if (col < GRID - 1) neighbors.push(emptyIdx + 1);
    const target = neighbors[Math.floor(Math.random() * neighbors.length)];
    [arr[emptyIdx], arr[target]] = [arr[target], arr[emptyIdx]];
    emptyIdx = target;
  }
  return arr;
};

const isSolved = (puzzle: number[]): boolean => {
  for (let i = 0; i < TOTAL - 1; i++) {
    if (puzzle[i] !== i + 1) return false;
  }
  return puzzle[TOTAL - 1] === 0;
};

export default function TemplePuzzle() {
  const {
    currentTower,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const floor = currentTower.floor;
  const [puzzle, setPuzzle] = useState<number[]>(() => shufflePuzzle(floor));
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const maxMoves = 30 + floor * 5;

  useEffect(() => {
    if (currentTower.isPlaying) {
      setPuzzle(shufflePuzzle(floor));
      setMoves(0);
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
    useGameStore.setState({ totalMatch3Games: (state.totalMatch3Games || 0) + 1 });
    setTimeout(() => useGameStore.getState().showVictory(), 500);
  }, [floor, selectedContinent, unlockCharacter, unlockLandmark, lightUpLocation, clearFloor]);

  const handleClick = useCallback((index: number) => {
    if (isComplete) return;
    const row = Math.floor(index / GRID);
    const col = index % GRID;
    const emptyIdx = puzzle.indexOf(0);
    const emptyRow = Math.floor(emptyIdx / GRID);
    const emptyCol = emptyIdx % GRID;

    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow);

    if (!isAdjacent) return;

    const newPuzzle = [...puzzle];
    [newPuzzle[index], newPuzzle[emptyIdx]] = [newPuzzle[emptyIdx], newPuzzle[index]];
    setPuzzle(newPuzzle);
    setMoves(m => m + 1);

    if (isSolved(newPuzzle)) {
      handleVictory();
    }
  }, [puzzle, isComplete, handleVictory]);

  const failed = moves >= maxMoves && !isComplete;

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <VictoryModal />

      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🏰 第 {floor} 层</div>
        <div className="text-white text-sm">🦶 {moves}/{maxMoves}</div>
      </div>

      {/* 目标预览 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">拼图进度</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 bg-blue-400"
              style={{ width: `${Math.max(0, (1 - moves / maxMoves)) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* 目标提示 */}
      <div className="text-xs text-gray-400 flex gap-2 flex-wrap justify-center">
        {Array.from({ length: TOTAL - 1 }, (_, i) => (
          <span key={i} className="w-7 h-7 flex items-center justify-center bg-gray-700 rounded text-sm">
            {PUZZLE_SYMBOLS[i]}
          </span>
        ))}
        <span className="w-7 h-7 flex items-center justify-center bg-gray-800 rounded text-xs text-gray-600">空</span>
      </div>

      {/* 拼图网格 */}
      <div className="grid gap-1 p-3 bg-gray-800 rounded-xl shadow-xl"
        style={{ gridTemplateColumns: `repeat(${GRID}, 80px)` }}
      >
        {puzzle.map((value, index) => {
          const isEmpty = value === 0;
          const isCorrectPos = value !== 0 && value === index + 1;
          return (
            <button
              key={index}
              onClick={() => handleClick(index)}
              disabled={isEmpty || isComplete || failed}
              className={`
                w-20 h-20 rounded-lg font-bold text-2xl transition-all duration-150
                ${isEmpty
                  ? 'bg-gray-700/30 border-2 border-dashed border-gray-600'
                  : isCorrectPos
                    ? 'bg-gradient-to-br from-blue-700/60 to-indigo-800/60 border-2 border-green-400/50 shadow-md shadow-green-400/20'
                    : 'bg-gradient-to-br from-blue-700/60 to-indigo-800/60 border-2 border-blue-400/30 hover:border-blue-300/60 hover:scale-105 active:scale-95 cursor-pointer'
                }
              `}
            >
              {!isEmpty && <span>{PUZZLE_SYMBOLS[value - 1]}</span>}
            </button>
          );
        })}
      </div>

      {failed && (
        <div className="text-center">
          <p className="text-red-400 font-bold mb-2">❌ 步数用尽！</p>
          <button
            onClick={() => { setPuzzle(shufflePuzzle(floor)); setMoves(0); setIsComplete(false); }}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-bold transition-colors"
          >
            🔄 重新挑战
          </button>
        </div>
      )}

      <div className="text-gray-400 text-xs text-center">
        {isComplete ? '🎉 拼图完成！' : '点击空格旁边的方块滑动，将所有符号归位'}
      </div>
    </div>
  );
}
