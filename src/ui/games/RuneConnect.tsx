/**
 * 符文连线游戏 - 南美
 * Flow Free 风格：在网格中连接相同颜色的符文，线路不可交叉
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from '../VictoryModal';

const GRID = 5;
const RUNE_COLORS = [
  { id: 0, color: '#ef4444', symbol: '🔴', name: '火' },
  { id: 1, color: '#22c55e', symbol: '🟢', name: '风' },
  { id: 2, color: '#3b82f6', symbol: '🔵', name: '水' },
  { id: 3, color: '#eab308', symbol: '🟡', name: '地' },
  { id: 4, color: '#a855f7', symbol: '🟣', name: '灵' },
];

interface Point { row: number; col: number; }
interface Endpoint { colorId: number; start: Point; end: Point; }

interface LevelConfig {
  endpoints: Endpoint[];
  pairCount: number;
}

// 预设关卡（保证可解）
const LEVEL_CONFIGS: LevelConfig[] = [
  // Level 1-2: 3对
  { pairCount: 3, endpoints: [
    { colorId: 0, start: { row: 0, col: 0 }, end: { row: 2, col: 2 } },
    { colorId: 1, start: { row: 0, col: 3 }, end: { row: 3, col: 1 } },
    { colorId: 2, start: { row: 4, col: 0 }, end: { row: 4, col: 4 } },
  ]},
  { pairCount: 3, endpoints: [
    { colorId: 0, start: { row: 0, col: 2 }, end: { row: 3, col: 0 } },
    { colorId: 1, start: { row: 1, col: 4 }, end: { row: 4, col: 2 } },
    { colorId: 2, start: { row: 0, col: 0 }, end: { row: 4, col: 4 } },
  ]},
  // Level 3-5: 4对
  { pairCount: 4, endpoints: [
    { colorId: 0, start: { row: 0, col: 0 }, end: { row: 2, col: 3 } },
    { colorId: 1, start: { row: 0, col: 4 }, end: { row: 3, col: 2 } },
    { colorId: 2, start: { row: 4, col: 0 }, end: { row: 4, col: 3 } },
    { colorId: 3, start: { row: 2, col: 0 }, end: { row: 3, col: 4 } },
  ]},
  { pairCount: 4, endpoints: [
    { colorId: 0, start: { row: 0, col: 1 }, end: { row: 3, col: 0 } },
    { colorId: 1, start: { row: 0, col: 3 }, end: { row: 2, col: 4 } },
    { colorId: 2, start: { row: 4, col: 1 }, end: { row: 4, col: 3 } },
    { colorId: 3, start: { row: 1, col: 0 }, end: { row: 3, col: 4 } },
  ]},
  { pairCount: 4, endpoints: [
    { colorId: 0, start: { row: 0, col: 0 }, end: { row: 4, col: 4 } },
    { colorId: 1, start: { row: 0, col: 2 }, end: { row: 3, col: 3 } },
    { colorId: 2, start: { row: 2, col: 0 }, end: { row: 4, col: 2 } },
    { colorId: 3, start: { row: 1, col: 4 }, end: { row: 3, col: 1 } },
  ]},
  // Level 6-8: 4对 harder
  { pairCount: 4, endpoints: [
    { colorId: 0, start: { row: 0, col: 0 }, end: { row: 1, col: 3 } },
    { colorId: 1, start: { row: 0, col: 4 }, end: { row: 4, col: 3 } },
    { colorId: 2, start: { row: 3, col: 0 }, end: { row: 4, col: 1 } },
    { colorId: 3, start: { row: 2, col: 2 }, end: { row: 3, col: 4 } },
  ]},
  { pairCount: 4, endpoints: [
    { colorId: 0, start: { row: 0, col: 1 }, end: { row: 4, col: 0 } },
    { colorId: 1, start: { row: 0, col: 3 }, end: { row: 4, col: 4 } },
    { colorId: 2, start: { row: 2, col: 1 }, end: { row: 3, col: 3 } },
    { colorId: 3, start: { row: 1, col: 0 }, end: { row: 2, col: 4 } },
  ]},
  { pairCount: 4, endpoints: [
    { colorId: 0, start: { row: 0, col: 2 }, end: { row: 3, col: 1 } },
    { colorId: 1, start: { row: 1, col: 0 }, end: { row: 4, col: 3 } },
    { colorId: 2, start: { row: 0, col: 4 }, end: { row: 2, col: 0 } },
    { colorId: 3, start: { row: 3, col: 4 }, end: { row: 4, col: 1 } },
  ]},
  // Level 9-10: 5对
  { pairCount: 5, endpoints: [
    { colorId: 0, start: { row: 0, col: 0 }, end: { row: 2, col: 2 } },
    { colorId: 1, start: { row: 0, col: 3 }, end: { row: 3, col: 0 } },
    { colorId: 2, start: { row: 1, col: 4 }, end: { row: 4, col: 2 } },
    { colorId: 3, start: { row: 4, col: 0 }, end: { row: 4, col: 4 } },
    { colorId: 4, start: { row: 2, col: 0 }, end: { row: 3, col: 3 } },
  ]},
  { pairCount: 5, endpoints: [
    { colorId: 0, start: { row: 0, col: 1 }, end: { row: 3, col: 0 } },
    { colorId: 1, start: { row: 0, col: 4 }, end: { row: 2, col: 3 } },
    { colorId: 2, start: { row: 1, col: 0 }, end: { row: 4, col: 1 } },
    { colorId: 3, start: { row: 3, col: 4 }, end: { row: 4, col: 3 } },
    { colorId: 4, start: { row: 2, col: 0 }, end: { row: 4, col: 4 } },
  ]},
];

export default function RuneConnect() {
  const {
    currentTower,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const floor = currentTower.floor;
  const levelConfig = LEVEL_CONFIGS[(floor - 1) % LEVEL_CONFIGS.length];

  // 每条线路: colorId -> 已画的路径点
  const [paths, setPaths] = useState<Map<number, Point[]>>(new Map());
  // 当前正在画的颜色
  const [drawingColor, setDrawingColor] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentTower.isPlaying) {
      setPaths(new Map());
      setDrawingColor(null);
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

  // 获取格子上的端点信息
  const getEndpoint = (row: number, col: number): Endpoint | null => {
    return levelConfig.endpoints.find(ep =>
      (ep.start.row === row && ep.start.col === col) ||
      (ep.end.row === row && ep.end.col === col)
    ) || null;
  };

  // 检查某个格子是否被某条路径占据
  const getCellColor = (row: number, col: number): number | null => {
    for (const [colorId, path] of paths) {
      if (path.some(p => p.row === row && p.col === col)) return colorId;
    }
    return null;
  };

  // 检查路径是否连通（起点到终点）
  const checkComplete = useCallback((newPaths: Map<number, Point[]>) => {
    for (const ep of levelConfig.endpoints) {
      const path = newPaths.get(ep.colorId);
      if (!path || path.length < 2) return false;
      const first = path[0];
      const last = path[path.length - 1];
      const startsAtStart = (first.row === ep.start.row && first.col === ep.start.col) ||
                            (first.row === ep.end.row && first.col === ep.end.col);
      const endsAtEnd = (last.row === ep.start.row && last.col === ep.start.col) ||
                        (last.row === ep.end.row && last.col === ep.end.col);
      if (!startsAtStart || !endsAtEnd) return false;
    }
    return true;
  }, [levelConfig]);

  const handleCellDown = useCallback((row: number, col: number) => {
    if (isComplete) return;
    const ep = getEndpoint(row, col);
    if (!ep) return;

    // 开始画线
    setDrawingColor(ep.colorId);
    setPaths(prev => {
      const next = new Map(prev);
      next.set(ep.colorId, [{ row, col }]);
      return next;
    });
  }, [isComplete, levelConfig]);

  const handleCellEnter = useCallback((row: number, col: number) => {
    if (drawingColor === null) return;

    setPaths(prev => {
      const currentPath = prev.get(drawingColor) || [];
      const lastPoint = currentPath[currentPath.length - 1];
      if (!lastPoint) return prev;

      // 只能相邻格
      const dr = Math.abs(row - lastPoint.row);
      const dc = Math.abs(col - lastPoint.col);
      if (!((dr === 1 && dc === 0) || (dr === 0 && dc === 1))) return prev;

      // 不能穿过其他颜色的线
      const existingColor = getCellColor(row, col);
      if (existingColor !== null && existingColor !== drawingColor) return prev;

      // 不能穿过自己的线（除非回到上一个点=撤销）
      const pathIdx = currentPath.findIndex(p => p.row === row && p.col === col);
      if (pathIdx >= 0 && pathIdx < currentPath.length - 1) {
        // 回退到该位置
        const next = new Map(prev);
        next.set(drawingColor, currentPath.slice(0, pathIdx + 1));
        return next;
      }
      if (pathIdx === currentPath.length - 1) return prev;

      const next = new Map(prev);
      next.set(drawingColor, [...currentPath, { row, col }]);
      return next;
    });
  }, [drawingColor]);

  const handleCellUp = useCallback(() => {
    if (drawingColor === null) return;
    // 检查是否完成了当前颜色的连接
    setPaths(prev => {
      const currentPath = prev.get(drawingColor) || [];
      const ep = levelConfig.endpoints.find(e => e.colorId === drawingColor);
      if (ep && currentPath.length >= 2) {
        const first = currentPath[0];
        const last = currentPath[currentPath.length - 1];
        const startsAtEndpoint = (first.row === ep.start.row && first.col === ep.start.col) ||
                                  (first.row === ep.end.row && first.col === ep.end.col);
        const endsAtEndpoint = (last.row === ep.start.row && last.col === ep.start.col) ||
                                (last.row === ep.end.row && last.col === ep.end.col);
        if (startsAtEndpoint && endsAtEndpoint) {
          // 连接成功，检查全部
          if (checkComplete(prev)) {
            setTimeout(() => handleVictory(), 300);
          }
        } else {
          // 未完成连接，清除这条路径
          const next = new Map(prev);
          next.delete(drawingColor);
          return next;
        }
      } else if (currentPath.length < 2) {
        const next = new Map(prev);
        next.delete(drawingColor);
        return next;
      }
      return prev;
    });
    setDrawingColor(null);
  }, [drawingColor, levelConfig, checkComplete, handleVictory]);

  const connectedCount = levelConfig.endpoints.filter(ep => {
    const path = paths.get(ep.colorId);
    if (!path || path.length < 2) return false;
    const first = path[0];
    const last = path[path.length - 1];
    return ((first.row === ep.start.row && first.col === ep.start.col) && (last.row === ep.end.row && last.col === ep.end.col)) ||
           ((first.row === ep.end.row && first.col === ep.end.col) && (last.row === ep.start.row && last.col === ep.start.col));
  }).length;

  return (
    <div className="flex flex-col items-center gap-3 select-none"
      onMouseUp={handleCellUp}
      onTouchEnd={handleCellUp}
    >
      <VictoryModal />

      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🌴 第 {floor} 层</div>
        <div className="text-green-400 text-sm">🔗 {connectedCount}/{levelConfig.pairCount}</div>
      </div>

      {/* 进度条 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">连接</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300 bg-green-400"
              style={{ width: `${(connectedCount / levelConfig.pairCount) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* 颜色提示 */}
      <div className="flex gap-2 flex-wrap justify-center">
        {levelConfig.endpoints.map(ep => {
          const rune = RUNE_COLORS[ep.colorId];
          const isConnected = (() => {
            const path = paths.get(ep.colorId);
            if (!path || path.length < 2) return false;
            const first = path[0];
            const last = path[path.length - 1];
            return ((first.row === ep.start.row && first.col === ep.start.col) && (last.row === ep.end.row && last.col === ep.end.col)) ||
                   ((first.row === ep.end.row && first.col === ep.end.col) && (last.row === ep.start.row && last.col === ep.start.col));
          })();
          return (
            <span key={ep.colorId} className={`text-xs px-2 py-1 rounded ${isConnected ? 'bg-green-800/50 text-green-300' : 'bg-gray-700/50 text-gray-400'}`}>
              {rune.symbol} {rune.name}
            </span>
          );
        })}
      </div>

      {/* 网格 */}
      <div ref={gridRef} className="grid gap-0.5 p-2 bg-gray-800 rounded-xl shadow-xl"
        style={{ gridTemplateColumns: `repeat(${GRID}, 64px)` }}
      >
        {Array.from({ length: GRID * GRID }, (_, idx) => {
          const row = Math.floor(idx / GRID);
          const col = idx % GRID;
          const ep = getEndpoint(row, col);
          const cellColor = getCellColor(row, col);
          const rune = ep ? RUNE_COLORS[ep.colorId] : null;
          const isInPath = cellColor !== null;

          return (
            <div
              key={idx}
              onMouseDown={() => handleCellDown(row, col)}
              onMouseEnter={() => handleCellEnter(row, col)}
              onTouchStart={() => handleCellDown(row, col)}
              onTouchMove={(e) => {
                const touch = e.touches[0];
                const el = document.elementFromPoint(touch.clientX, touch.clientY);
                if (el) {
                  const cellIdx = Array.from(el.parentElement?.children || []).indexOf(el);
                  if (cellIdx >= 0) {
                    handleCellEnter(Math.floor(cellIdx / GRID), cellIdx % GRID);
                  }
                }
              }}
              className={`
                w-16 h-16 rounded-lg flex items-center justify-center text-xl transition-colors
                ${ep
                  ? 'cursor-pointer border-2'
                  : isInPath
                    ? 'cursor-pointer'
                    : 'bg-gray-700/40 cursor-crosshair hover:bg-gray-600/40'
                }
              `}
              style={ep ? {
                backgroundColor: `${rune?.color}33`,
                borderColor: rune?.color,
              } : isInPath ? {
                backgroundColor: `${RUNE_COLORS[cellColor].color}22`,
              } : undefined}
            >
              {ep && <span className="text-2xl drop-shadow-lg">{rune?.symbol}</span>}
              {!ep && isInPath && (
                <span className="text-lg opacity-60">{RUNE_COLORS[cellColor].symbol}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-gray-400 text-xs text-center">
        {isComplete ? '🎉 全部连通！' : '从端点拖动连线，相同颜色配对，线路不可交叉'}
      </div>
    </div>
  );
}
