/**
 * 开心消消乐风格三消游戏
 * 特性：四消/五消特殊方块、特殊组合、冰块/锁链障碍、关卡目标、连击动画
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from './VictoryModal';

// ==================== 常量定义 ====================
const BOARD_SIZE = 8;

// 方块类型 - 用可爱小动物
type TileType = 'fox' | 'frog' | 'bear' | 'owl' | 'cat';
const TILE_TYPES: TileType[] = ['fox', 'frog', 'bear', 'owl', 'cat'];

// 特殊方块类型
type SpecialType = 'none' | 'line_h' | 'line_v' | 'bomb' | 'rainbow';
const SPECIAL_EMOJI: Record<SpecialType, string> = {
  none: '', line_h: '➡️', line_v: '⬆️', bomb: '💥', rainbow: '🌈',
};

// 动物 emoji 和颜色
const TILE_EMOJI: Record<TileType, string> = {
  fox: '🦊', frog: '🐸', bear: '🐻', owl: '🦉', cat: '🐱',
};
const TILE_BG: Record<TileType, string> = {
  fox: 'bg-red-500', frog: 'bg-green-500', bear: 'bg-amber-600',
  owl: 'bg-blue-500', cat: 'bg-purple-500',
};
const TILE_GLOW: Record<TileType, string> = {
  fox: 'shadow-red-400/60', frog: 'shadow-green-400/60', bear: 'shadow-amber-400/60',
  owl: 'shadow-blue-400/60', cat: 'shadow-purple-400/60',
};

// 障碍类型
type ObstacleType = 'none' | 'ice' | 'chain';

// 关卡目标类型
type GoalType = 'score' | 'clear_tile' | 'clear_ice' | 'clear_chain';
interface LevelGoal {
  type: GoalType;
  target: number;
  current: number;
  tileType?: TileType; // clear_tile 用
}

// 棋盘单元格
interface Cell {
  tile: TileType | '';       // 空表示已消除
  special: SpecialType;
  obstacle: ObstacleType;
}

// 动画状态
interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  vx: number;
  vy: number;
  life: number;
}

// ==================== 棋盘工具函数 ====================

const createCell = (tile: TileType, special: SpecialType = 'none', obstacle: ObstacleType = 'none'): Cell => ({
  tile, special, obstacle,
});

const createEmptyCell = (): Cell => createCell('' as TileType);

const createBoard = (): Cell[][] => {
  const board: Cell[][] = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    board[row] = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      let tile: TileType;
      do {
        tile = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
      } while (
        (col >= 2 && board[row][col - 1].tile === tile && board[row][col - 2].tile === tile) ||
        (row >= 2 && board[row - 1][col].tile === tile && board[row - 2][col].tile === tile)
      );
      board[row][col] = createCell(tile);
    }
  }
  return board;
};

// 生成关卡障碍（随层数增加）
const generateObstacles = (board: Cell[][], floor: number): Cell[][] => {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  // 每2层增加一些冰块
  const iceCount = Math.min(floor * 2, 12);
  for (let i = 0; i < iceCount; i++) {
    const r = Math.floor(Math.random() * BOARD_SIZE);
    const c = Math.floor(Math.random() * BOARD_SIZE);
    if (newBoard[r][c].tile && newBoard[r][c].obstacle === 'none') {
      newBoard[r][c].obstacle = 'ice';
    }
  }
  // 第5层起增加锁链
  if (floor >= 5) {
    const chainCount = Math.min(floor - 3, 6);
    for (let i = 0; i < chainCount; i++) {
      const r = Math.floor(Math.random() * BOARD_SIZE);
      const c = Math.floor(Math.random() * BOARD_SIZE);
      if (newBoard[r][c].tile && newBoard[r][c].obstacle === 'none') {
        newBoard[r][c].obstacle = 'chain';
      }
    }
  }
  return newBoard;
};

// 生成关卡目标
const generateGoals = (floor: number): LevelGoal[] => {
  const goals: LevelGoal[] = [];
  // 总有分数目标
  goals.push({ type: 'score', target: floor * 250, current: 0 });
  // 第3层起增加消除指定方块目标
  if (floor >= 3) {
    const tileType = TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];
    goals.push({ type: 'clear_tile', target: 10 + floor * 3, current: 0, tileType });
  }
  // 第5层起增加冰块目标
  if (floor >= 5) {
    goals.push({ type: 'clear_ice', target: Math.min(floor * 2, 12), current: 0 });
  }
  // 第7层起增加锁链目标
  if (floor >= 7) {
    goals.push({ type: 'clear_chain', target: Math.min(floor - 3, 6), current: 0 });
  }
  return goals;
};

// ==================== 匹配检测 ====================

interface MatchGroup {
  positions: [number, number][];
  tileType: TileType;
  isHorizontal: boolean;
  length: number;
}

const findMatches = (board: Cell[][]): MatchGroup[] => {
  const matches: MatchGroup[] = [];
  const visited = new Set<string>();

  // 横向匹配
  for (let row = 0; row < BOARD_SIZE; row++) {
    let col = 0;
    while (col < BOARD_SIZE) {
      const tile = board[row][col].tile;
      if (!tile) { col++; continue; }
      let end = col + 1;
      while (end < BOARD_SIZE && board[row][end].tile === tile) end++;
      const len = end - col;
      if (len >= 3) {
        const positions: [number, number][] = [];
        for (let c = col; c < end; c++) {
          positions.push([row, c]);
          visited.add(`${row},${c}`);
        }
        matches.push({ positions, tileType: tile, isHorizontal: true, length: len });
      }
      col = end;
    }
  }

  // 纵向匹配
  for (let col = 0; col < BOARD_SIZE; col++) {
    let row = 0;
    while (row < BOARD_SIZE) {
      const tile = board[row][col].tile;
      if (!tile) { row++; continue; }
      let end = row + 1;
      while (end < BOARD_SIZE && board[end][col].tile === tile) end++;
      const len = end - row;
      if (len >= 3) {
        const positions: [number, number][] = [];
        for (let r = row; r < end; r++) {
          positions.push([r, col]);
          visited.add(`${r},${col}`);
        }
        matches.push({ positions, tileType: tile, isHorizontal: false, length: len });
      }
      row = end;
    }
  }

  return matches;
};

// 判断两个匹配是否交叉（L/T形）
const findCrossPoint = (matches: MatchGroup[]): [number, number] | null => {
  const posMap = new Map<string, number>();
  for (const m of matches) {
    for (const [r, c] of m.positions) {
      const key = `${r},${c}`;
      posMap.set(key, (posMap.get(key) || 0) + 1);
    }
  }
  for (const [key, count] of posMap) {
    if (count >= 2) {
      const [r, c] = key.split(',').map(Number);
      return [r, c];
    }
  }
  return null;
};

// 根据匹配生成特殊方块
const determineSpecial = (
  match: MatchGroup,
  allMatches: MatchGroup[],
  _board: Cell[][],
  swapPos1?: [number, number],
  swapPos2?: [number, number]
): { pos: [number, number]; special: SpecialType } | null => {
  const { length, isHorizontal } = match;

  // 五消 → 彩虹
  if (length >= 5) {
    // 优先放在交换位置
    const pos = preferSwapPos(match.positions, swapPos1, swapPos2);
    return { pos, special: 'rainbow' };
  }

  // L/T形 → 爆炸包
  const crossPoint = findCrossPoint(allMatches);
  if (crossPoint && match.positions.some(([r, c]) => r === crossPoint[0] && c === crossPoint[1])) {
    return { pos: crossPoint, special: 'bomb' };
  }

  // 四消 → 直线消除器
  if (length === 4) {
    const pos = preferSwapPos(match.positions, swapPos1, swapPos2);
    return { pos, special: isHorizontal ? 'line_h' : 'line_v' };
  }

  return null;
};

const preferSwapPos = (
  positions: [number, number][],
  swapPos1?: [number, number],
  swapPos2?: [number, number]
): [number, number] => {
  if (swapPos1 && positions.some(([r, c]) => r === swapPos1[0] && c === swapPos1[1])) return swapPos1;
  if (swapPos2 && positions.some(([r, c]) => r === swapPos2[0] && c === swapPos2[1])) return swapPos2;
  return positions[Math.floor(positions.length / 2)];
};

// ==================== 特殊方块效果 ====================

const triggerSpecialEffect = (
  board: Cell[][],
  row: number,
  col: number,
  special: SpecialType,
  tileType: TileType | '',
  targetTile?: TileType // 彩虹目标
): Set<string> => {
  const destroyed = new Set<string>();

  const destroy = (r: number, c: number) => {
    if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return;
    destroyed.add(`${r},${c}`);
  };

  switch (special) {
    case 'line_h':
      for (let c = 0; c < BOARD_SIZE; c++) destroy(row, c);
      break;
    case 'line_v':
      for (let r = 0; r < BOARD_SIZE; r++) destroy(r, col);
      break;
    case 'bomb':
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) destroy(row + dr, col + dc);
      }
      break;
    case 'rainbow':
      // 消除所有指定类型的方块
      const targetType = targetTile || tileType;
      if (targetType) {
        for (let r = 0; r < BOARD_SIZE; r++) {
          for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c].tile === targetType) destroy(r, c);
          }
        }
      }
      break;
  }

  return destroyed;
};

// 特殊方块组合效果
const triggerComboSpecial = (
  board: Cell[][],
  r1: number, c1: number, s1: SpecialType, t1: TileType | '',
  r2: number, c2: number, s2: SpecialType, t2: TileType | ''
): Set<string> => {
  const destroyed = new Set<string>();

  const destroy = (r: number, c: number) => {
    if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return;
    destroyed.add(`${r},${c}`);
  };

  // 彩虹 + 任意特殊 = 全屏消除该类型+特殊效果
  if (s1 === 'rainbow' || s2 === 'rainbow') {
    const otherSpecial = s1 === 'rainbow' ? s2 : s1;
    const rainbowType = s1 === 'rainbow' ? t1 : t2;
    const otherType = s1 === 'rainbow' ? t2 : t1;
    // 先消除该类型所有方块
    const targetType = otherType || rainbowType;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c].tile === targetType) {
          destroy(r, c);
          // 再对每个位置触发其他特殊效果
          if (otherSpecial === 'bomb') {
            for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) destroy(r + dr, c + dc);
          } else if (otherSpecial === 'line_h') {
            for (let cc = 0; cc < BOARD_SIZE; cc++) destroy(r, cc);
          } else if (otherSpecial === 'line_v') {
            for (let rr = 0; rr < BOARD_SIZE; rr++) destroy(rr, c);
          }
        }
      }
    }
    return destroyed;
  }

  // 直线 + 直线 = 十字清除
  if ((s1 === 'line_h' || s1 === 'line_v') && (s2 === 'line_h' || s2 === 'line_v')) {
    for (let c = 0; c < BOARD_SIZE; c++) destroy(r1, c);
    for (let r = 0; r < BOARD_SIZE; r++) destroy(r, c1);
    for (let c = 0; c < BOARD_SIZE; c++) destroy(r2, c);
    for (let r = 0; r < BOARD_SIZE; r++) destroy(r, c2);
    return destroyed;
  }

  // 直线 + 爆炸 = 3行3列清除
  if ((s1 === 'line_h' || s1 === 'line_v') && s2 === 'bomb' ||
      s1 === 'bomb' && (s2 === 'line_h' || s2 === 'line_v')) {
    const lineR = s1 === 'line_h' || s1 === 'line_v' ? r1 : r2;
    const lineC = s1 === 'line_h' || s1 === 'line_v' ? c1 : c2;
    const bombR = s1 === 'bomb' ? r1 : r2;
    const bombC = s1 === 'bomb' ? c1 : c2;
    for (let c = 0; c < BOARD_SIZE; c++) destroy(lineR, c);
    for (let r = 0; r < BOARD_SIZE; r++) destroy(r, lineC);
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) destroy(bombR + dr, bombC + dc);
    }
    return destroyed;
  }

  // 爆炸 + 爆炸 = 大范围5×5清除
  if (s1 === 'bomb' && s2 === 'bomb') {
    const centerR = Math.round((r1 + r2) / 2);
    const centerC = Math.round((c1 + c2) / 2);
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) destroy(centerR + dr, centerC + dc);
    }
    return destroyed;
  }

  // fallback：各自触发
  const d1 = triggerSpecialEffect(board, r1, c1, s1, t1);
  const d2 = triggerSpecialEffect(board, r2, c2, s2, t2);
  d1.forEach(p => destroyed.add(p));
  d2.forEach(p => destroyed.add(p));
  return destroyed;
};

// ==================== 重力掉落 ====================

interface FallInfo {
  [key: string]: number; // "row,col" -> 掉落距离
}

const applyGravity = (board: Cell[][]): { newBoard: Cell[][]; fellFrom: FallInfo } => {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const fellFrom: FallInfo = {};

  for (let col = 0; col < BOARD_SIZE; col++) {
    // 从下往上收集非空方块
    const column: Cell[] = [];
    for (let row = BOARD_SIZE - 1; row >= 0; row--) {
      if (newBoard[row][col].tile) {
        column.push(newBoard[row][col]);
      }
    }

    // 填充新方块
    while (column.length < BOARD_SIZE) {
      column.push(createCell(TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)]));
    }

    // 从下到上填入，记录掉落
    for (let row = BOARD_SIZE - 1; row >= 0; row--) {
      const oldTile = newBoard[row][col].tile;
      const newCell = column[BOARD_SIZE - 1 - row];
      newBoard[row][col] = newCell;
      if (!oldTile && newCell.tile) {
        // 这个位置新填充了方块
        fellFrom[`${row},${col}`] = BOARD_SIZE - row;
      }
    }
  }

  return { newBoard, fellFrom };
};

// ==================== 主组件 ====================

export default function Match3Game() {
  const {
    currentTower,
    updateMatch3,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const scoreRef = useRef(0);
  const goalsRef = useRef<LevelGoal[]>([]);
  const floatIdRef = useRef(0);

  // 棋盘和游戏状态
  const [board, setBoard] = useState<Cell[][]>(() => createBoard());
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [moves, setMoves] = useState(30);
  const [goals, setGoals] = useState<LevelGoal[]>(() => {
    const g = generateGoals(currentTower.floor);
    goalsRef.current = g;
    return g;
  });

  // 动画状态
  const [matchedCells, setMatchedCells] = useState<Set<string>>(new Set());
  const [removingCells, setRemovingCells] = useState<Set<string>>(new Set());
  const [fallingCells, setFallingCells] = useState<FallInfo>({});
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [comboText, setComboText] = useState<string | null>(null);
  const [swappingCells, setSwappingCells] = useState<[number, number][]>([]);
  const particleIdRef = useRef(0);
  scoreRef.current = score;

  const floor = currentTower.floor;

  // 层数变化时重置
  useEffect(() => {
    if (currentTower.isPlaying) {
      const b = generateObstacles(createBoard(), floor);
      setBoard(b);
      setScore(0);
      setSelected(null);
      setIsAnimating(false);
      setMoves(30);
      setMatchedCells(new Set());
      setRemovingCells(new Set());
      setFallingCells({});
      setFloatingTexts([]);
      setParticles([]);
      setComboText(null);
      setSwappingCells([]);
      setGoals(generateGoals(floor));
      goalsRef.current = generateGoals(floor);
    }
  }, [floor, currentTower.isPlaying]);

  // 添加飘字
  const addFloating = useCallback((row: number, col: number, text: string, color: string) => {
    const id = floatIdRef.current++;
    setFloatingTexts(prev => [...prev, { id, x: col * 44 + 20, y: row * 44, text, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(f => f.id !== id));
    }, 1000);
  }, []);

  // 添加粒子
  const addParticles = useCallback((row: number, col: number, emoji: string, count: number = 4) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const id = particleIdRef.current++;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      newParticles.push({
        id,
        x: col * 44 + 20,
        y: row * 44 + 20,
        emoji,
        vx: Math.cos(angle) * (80 + Math.random() * 60),
        vy: Math.sin(angle) * (80 + Math.random() * 60) - 40,
        life: 1,
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
    // 动画粒子
    const duration = 600;
    const startTime = Date.now();
    const animateParticles = () => {
      const elapsed = Date.now() - startTime;
      const t = elapsed / duration;
      if (t >= 1) {
        setParticles(prev => prev.filter(p => !newParticles.some(np => np.id === p.id)));
        return;
      }
      setParticles(prev => prev.map(p => {
        if (!newParticles.some(np => np.id === p.id)) return p;
        return {
          ...p,
          x: p.x + p.vx * 0.016,
          y: p.y + p.vy * 0.016,
          vy: p.vy + 300 * 0.016, // 重力
          life: 1 - t,
        };
      }));
      requestAnimationFrame(animateParticles);
    };
    requestAnimationFrame(animateParticles);
  }, []);

  // 更新目标
  const updateGoals = useCallback((destroyedPositions: Set<string>, boardBefore: Cell[][], pts: number) => {
    setGoals(prev => {
      const next = prev.map(g => {
        switch (g.type) {
          case 'score':
            return { ...g, current: g.current + pts };
          case 'clear_tile':
            if (!g.tileType) return g;
            return {
              ...g,
              current: g.current + [...destroyedPositions].filter(p => {
                const [r, c] = p.split(',').map(Number);
                return boardBefore[r]?.[c]?.tile === g.tileType;
              }).length,
            };
          case 'clear_ice':
            return {
              ...g,
              current: g.current + [...destroyedPositions].filter(p => {
                const [r, c] = p.split(',').map(Number);
                return boardBefore[r]?.[c]?.obstacle === 'ice';
              }).length,
            };
          case 'clear_chain':
            return {
              ...g,
              current: g.current + [...destroyedPositions].filter(p => {
                const [r, c] = p.split(',').map(Number);
                return boardBefore[r]?.[c]?.obstacle === 'chain';
              }).length,
            };
          default:
            return g;
        }
      });
      goalsRef.current = next;
      return next;
    });
  }, []);

  // 检查是否所有目标达成
  const checkAllGoalsMet = useCallback((): boolean => {
    const currentGoals = goalsRef.current.length > 0 ? goalsRef.current : goals;
    return currentGoals.every(g => g.current >= g.target);
  }, [goals]);

  // ==================== 核心处理管线 ====================

  const processBoard = useCallback((
    inputBoard: Cell[][],
    currentScore: number,
    currentCombo: number,
    swapPos1?: [number, number],
    swapPos2?: [number, number],
    depth: number = 0
  ) => {
    const matches = findMatches(inputBoard);
    if (matches.length === 0) {
      // 无更多匹配，结束
      setBoard(inputBoard);
      setScore(currentScore);
      setIsAnimating(false);
      updateMatch3({
        board: inputBoard.map(r => r.map(c => TILE_TYPES.indexOf(c.tile as TileType))),
        score: currentScore,
        isProcessing: false,
      });

      // 检查通关
      if (checkAllGoalsMet()) {
        setTimeout(() => {
          const regionCountryIds = selectedContinent ? (REGION_COUNTRIES[selectedContinent as keyof typeof REGION_COUNTRIES] || []) : [];
          const regionCountries = (countriesData as any[]).filter((c: any) => regionCountryIds.includes(c.id));
          const regionCharIds = regionCountries.flatMap((c: any) => c.characterIds || []);
          const regionLmkIds = regionCountries.flatMap((c: any) => c.landmarkIds || []);
          const regionCharacters = (charactersData as any[]).filter((c: any) => regionCharIds.includes(c.id));
          const regionLandmarks = (landmarksData as any[]).filter((l: any) => regionLmkIds.includes(l.id));

          // 解锁角色
          const levelCharacter = regionCharacters[currentTower.floor - 1];
          if (levelCharacter) unlockCharacter(levelCharacter.id);

          // 解锁地标（偶数层）
          if (currentTower.floor % 2 === 0) {
            const levelLandmark = regionLandmarks[Math.floor(currentTower.floor / 2) - 1];
            if (levelLandmark) unlockLandmark(levelLandmark.id);
          }
          // 角色关联地标也解锁
          if (levelCharacter?.relatedLandmark) unlockLandmark(levelCharacter.relatedLandmark);

          if (selectedContinent) {
            lightUpLocation(selectedContinent, `floor-${currentTower.floor}`);
            clearFloor(selectedContinent, currentTower.floor);
          }

          // 更新统计数据和触发成就
          const state = useGameStore.getState();
          const newTotalGames = (state.totalMatch3Games || 0) + 1;
          const newTotalScore = (state.totalMatch3Score || 0) + currentScore;

          // 检查消消乐和得分成就
          const achievements = [...state.achievements];
          const notifications = [...(state.achievementNotifications || [])];
          const tryUnlock = (id: string) => {
            const a = achievements.find(a => a.id === id);
            if (a && !a.unlockedAt) {
              a.unlockedAt = Date.now();
              notifications.push({ id: a.id, name: a.name, icon: a.icon, shown: false });
            }
          };

          if (newTotalGames >= 5) tryUnlock('match3_5');
          if (newTotalGames >= 20) tryUnlock('match3_20');
          if (currentScore >= 10000) tryUnlock('score_10000');

          useGameStore.setState({
            totalMatch3Games: newTotalGames,
            totalMatch3Score: newTotalScore,
            achievements,
            achievementNotifications: notifications,
          });

          useGameStore.getState().showVictory();
        }, 600);
      }
      return;
    }

    // 收集所有要消除的位置
    const toDestroy = new Set<string>();
    const specialCreations: { pos: [number, number]; special: SpecialType; tile: TileType }[] = [];
    const boardBefore = inputBoard.map(r => r.map(c => ({ ...c })));

    for (const match of matches) {
      // 确定是否生成特殊方块
      const specialResult = determineSpecial(match, matches, inputBoard, swapPos1, swapPos2);
      for (const [r, c] of match.positions) {
        // 锁链：不消除方块，只破坏锁链
        if (inputBoard[r][c].obstacle === 'chain') {
          // 标记但不加入toDestroy，只破坏chain
        } else {
          toDestroy.add(`${r},${c}`);
        }
      }
      if (specialResult) {
        specialCreations.push({
          pos: specialResult.pos,
          special: specialResult.special,
          tile: match.tileType,
        });
      }
    }

    // 计算分数
    const comboMultiplier = Math.max(1, currentCombo + 1);
    const pts = toDestroy.size * 10 * comboMultiplier;

    // 阶段1: 高亮动画
    setMatchedCells(toDestroy);
    if (currentCombo > 0) {
      setComboText(`x${comboMultiplier} 连击!`);
      setTimeout(() => setComboText(null), 800);
    }

    setTimeout(() => {
      // 阶段2: 消除动画
      setMatchedCells(new Set());
      setRemovingCells(toDestroy);

      // 生成粒子
      toDestroy.forEach(pos => {
        const [r, c] = pos.split(',').map(Number);
        const tile = inputBoard[r][c].tile;
        if (tile) {
          addParticles(r, c, TILE_EMOJI[tile as TileType], 3);
          addFloating(r, c, `+${10 * comboMultiplier}`, tile === 'fox' ? '#ef4444' : tile === 'frog' ? '#22c55e' : tile === 'bear' ? '#d97706' : tile === 'owl' ? '#3b82f6' : '#a855f7');
        }
      });

      setTimeout(() => {
        // 阶段3: 应用消除
        setRemovingCells(new Set());
        const newBoard = inputBoard.map(r => r.map(c => ({ ...c })));

        // 处理障碍：冰块旁边有消除→破坏冰块
        for (const pos of toDestroy) {
          const [r, c] = pos.split(',').map(Number);
          // 破坏周围的冰块
          for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
              if (newBoard[nr][nc].obstacle === 'ice') {
                newBoard[nr][nc].obstacle = 'none';
                addFloating(nr, nc, '🧊碎!', '#87ceeb');
              }
            }
          }
          // 锁链方块被匹配→破坏锁链（但方块保留）
          if (newBoard[r][c].obstacle === 'chain') {
            newBoard[r][c].obstacle = 'none';
            addFloating(r, c, '⛓️断!', '#9ca3af');
          } else {
            newBoard[r][c] = createEmptyCell();
          }
        }

        // 生成特殊方块
        for (const { pos, special, tile } of specialCreations) {
          const [r, c] = pos;
          newBoard[r][c] = createCell(tile, special);
        }

        // 重力掉落
        const { newBoard: afterGravity, fellFrom } = applyGravity(newBoard);
        setFallingCells(fellFrom);
        setBoard(afterGravity);

        // 更新目标
        updateGoals(toDestroy, boardBefore, pts);

        setTimeout(() => {
          // 阶段4: 检查连锁
          setFallingCells({});
          processBoard(afterGravity, currentScore + pts, currentCombo + 1, undefined, undefined, depth + 1);
        }, 350);
      }, 250);
    }, 300);
  }, [addFloating, addParticles, updateGoals, checkAllGoalsMet, selectedContinent, currentTower.floor, unlockCharacter, unlockLandmark, lightUpLocation, clearFloor, updateMatch3]);

  // ==================== 交换/特殊方块触发 ====================

  const handleClick = useCallback((row: number, col: number) => {
    if (isAnimating || moves <= 0 || checkAllGoalsMet()) return;
    const cell = board[row][col];

    // 彩虹方块：直接选择目标类型
    if (cell.special === 'rainbow' && cell.tile === '') {
      // 空彩虹（理论上不会出现）
      return;
    }

    if (!selected) {
      setSelected([row, col]);
      return;
    }

    const [selR, selC] = selected;

    // 点击自身 → 取消选择
    if (selR === row && selC === col) {
      setSelected(null);
      return;
    }

    // 检查是否相邻
    const rowDiff = Math.abs(selR - row);
    const colDiff = Math.abs(selC - col);
    const isAdjacent = (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);

    const selCell = board[selR][selC];

    // 特殊方块组合：两个特殊方块互换
    if (isAdjacent && selCell.special !== 'none' && cell.special !== 'none') {
      setIsAnimating(true);
      setSelected(null);
      setMoves(prev => prev - 1);

      const destroyed = triggerComboSpecial(
        board, selR, selC, selCell.special, selCell.tile,
        row, col, cell.special, cell.tile
      );

      // 高亮+消除动画
      setMatchedCells(destroyed);
      setTimeout(() => {
        setMatchedCells(new Set());
        setRemovingCells(destroyed);
        const pts = destroyed.size * 15;
        destroyed.forEach(pos => {
          const [r, c] = pos.split(',').map(Number);
          const tile = board[r]?.[c]?.tile;
          if (tile) addParticles(r, c, TILE_EMOJI[tile as TileType] || '✨', 5);
        });

        setTimeout(() => {
          setRemovingCells(new Set());
          const newBoard = board.map(r => r.map(c => ({ ...c })));
          const boardBefore = board.map(r => r.map(c => ({ ...c })));

          destroyed.forEach(pos => {
            const [r, c] = pos.split(',').map(Number);
            // 破坏周围冰块
            for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && newBoard[nr][nc].obstacle === 'ice') {
                newBoard[nr][nc].obstacle = 'none';
              }
            }
            if (newBoard[r][c].obstacle === 'chain') {
              newBoard[r][c].obstacle = 'none';
            } else {
              newBoard[r][c] = createEmptyCell();
            }
          });

          const { newBoard: afterGravity, fellFrom } = applyGravity(newBoard);
          setFallingCells(fellFrom);
          setBoard(afterGravity);
          updateGoals(destroyed, boardBefore, pts);

          setTimeout(() => {
            setFallingCells({});
            processBoard(afterGravity, scoreRef.current + pts, 1);
          }, 350);
        }, 250);
      }, 300);
      return;
    }

    // 彩虹 + 普通方块
    if (isAdjacent && (selCell.special === 'rainbow' || cell.special === 'rainbow')) {
      setIsAnimating(true);
      setSelected(null);
      setMoves(prev => prev - 1);

      const isSelRainbow = selCell.special === 'rainbow';
      const rainbowR = isSelRainbow ? selR : row;
      const rainbowC = isSelRainbow ? selC : col;
      const targetTileType = isSelRainbow ? cell.tile : selCell.tile;

      const destroyed = triggerSpecialEffect(board, rainbowR, rainbowC, 'rainbow', '', targetTileType as TileType);

      setMatchedCells(destroyed);
      setTimeout(() => {
        setMatchedCells(new Set());
        setRemovingCells(destroyed);
        const pts = destroyed.size * 15;
        destroyed.forEach(pos => {
          const [r, c] = pos.split(',').map(Number);
          addParticles(r, c, TILE_EMOJI[targetTileType as TileType] || '🌈', 3);
        });

        setTimeout(() => {
          setRemovingCells(new Set());
          const newBoard = board.map(r => r.map(c => ({ ...c })));
          const boardBefore = board.map(r => r.map(c => ({ ...c })));
          destroyed.forEach(pos => {
            const [r, c] = pos.split(',').map(Number);
            if (newBoard[r][c].obstacle === 'chain') {
              newBoard[r][c].obstacle = 'none';
            } else {
              newBoard[r][c] = createEmptyCell();
            }
            for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && newBoard[nr][nc].obstacle === 'ice') {
                newBoard[nr][nc].obstacle = 'none';
              }
            }
          });
          const { newBoard: afterGravity, fellFrom } = applyGravity(newBoard);
          setFallingCells(fellFrom);
          setBoard(afterGravity);
          updateGoals(destroyed, boardBefore, pts);
          setTimeout(() => {
            setFallingCells({});
            processBoard(afterGravity, scoreRef.current + pts, 1);
          }, 350);
        }, 250);
      }, 300);
      return;
    }

    // 普通交换
    if (isAdjacent) {
      // 锁链方块不能移动
      if (selCell.obstacle === 'chain' || cell.obstacle === 'chain') {
        setSelected(null);
        return;
      }

      setIsAnimating(true);
      setSelected(null);
      setSwappingCells([[selR, selC], [row, col]]);

      // 交换
      const newBoard = board.map(r => r.map(c => ({ ...c })));
      const temp = { ...newBoard[selR][selC] };
      newBoard[selR][selC] = { ...newBoard[row][col] };
      newBoard[row][col] = temp;

      // 检查是否有匹配
      const matches = findMatches(newBoard);

      if (matches.length > 0) {
        setMoves(prev => prev - 1);
        setSwappingCells([]);
        setBoard(newBoard);
        processBoard(newBoard, scoreRef.current, 0, [selR, selC], [row, col]);
      } else {
        // 没有匹配，换回
        setTimeout(() => {
          setSwappingCells([]);
          setBoard(board);
          setIsAnimating(false);
        }, 200);
      }
    } else {
      // 不相邻 → 重新选择
      setSelected([row, col]);
    }
  }, [selected, board, isAnimating, moves, checkAllGoalsMet, addFloating, addParticles, processBoard, updateGoals]);

  // ==================== 渲染 ====================

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <VictoryModal />

      {/* 头部信息 */}
      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🏰 第 {floor} 层</div>
        <div className="text-base font-bold text-yellow-400">{score} 分</div>
        <div className="text-white text-sm">🦶 {moves} 步</div>
      </div>

      {/* 关卡目标 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2 space-y-1">
        {goals.map((goal, i) => {
          const pct = Math.min((goal.current / goal.target) * 100, 100);
          const isDone = goal.current >= goal.target;
          const label = goal.type === 'score' ? '🏆 得分' :
            goal.type === 'clear_tile' ? `${TILE_EMOJI[goal.tileType!]} 消除` :
            goal.type === 'clear_ice' ? '🧊 碎冰' : '⛓️ 断链';
          return (
            <div key={i} className="flex items-center gap-2">
              <span className={`text-xs w-16 ${isDone ? 'text-green-400' : 'text-gray-300'}`}>
                {isDone ? '✅' : label}
              </span>
              <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isDone ? 'bg-green-400' : 'bg-yellow-400'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-12 text-right">
                {Math.min(goal.current, goal.target)}/{goal.target}
              </span>
            </div>
          );
        })}
      </div>

      {/* 棋盘容器 */}
      <div className="relative">
        <div
          className="grid gap-1 p-2 bg-gray-800 rounded-xl shadow-xl"
          style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 40px)` }}
        >
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const key = `${rowIndex}-${colIndex}`;
              const isMatched = matchedCells.has(key);
              const isRemoving = removingCells.has(key);
              const fallDistance = fallingCells[key] || 0;
              const isSelected = selected?.[0] === rowIndex && selected?.[1] === colIndex;
              const isSwapping = swappingCells.some(([r, c]) => r === rowIndex && c === colIndex);
              const isHidden = isRemoving || !cell.tile;
              const hasSpecial = cell.special !== 'none';

              return (
                <button
                  key={key}
                  onClick={() => handleClick(rowIndex, colIndex)}
                  disabled={isAnimating || moves <= 0 || checkAllGoalsMet()}
                  className={`
                    w-10 h-10 rounded-lg font-bold text-lg relative overflow-hidden
                    ${isHidden ? 'bg-gray-700/50' : TILE_BG[cell.tile as TileType]}
                    ${isSelected ? 'ring-3 ring-yellow-400 scale-110 z-10' : ''}
                    ${hasSpecial && !isHidden ? 'ring-2 ring-yellow-300 shadow-lg shadow-yellow-400/30' : ''}
                    ${!isAnimating && !isHidden ? 'hover:scale-105 active:scale-95 cursor-pointer' : ''}
                    ${cell.obstacle === 'ice' ? 'ring-2 ring-cyan-300 shadow-md shadow-cyan-300/40' : ''}
                    ${cell.obstacle === 'chain' ? 'ring-2 ring-gray-300 shadow-md shadow-gray-400/50' : ''}
                  `}
                  style={
                    isMatched ? {
                      animationName: 'matchPulse',
                      animationDuration: '0.3s',
                      animationTimingFunction: 'ease-in-out',
                      animationDelay: '0ms',
                    } : isRemoving ? {
                      animationName: 'tileRemove',
                      animationDuration: '0.25s',
                      animationTimingFunction: 'ease-in',
                      animationFillMode: 'forwards',
                      animationDelay: '0ms',
                    } : fallDistance > 0 ? {
                      animationName: 'tileDrop',
                      animationDuration: '0.3s',
                      animationTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                      animationFillMode: 'forwards',
                      animationDelay: `${(BOARD_SIZE - rowIndex) * 25}ms`,
                      '--fall-distance': `${fallDistance * 44}px`,
                    } as React.CSSProperties : isSwapping ? {
                      animationName: 'swapBounce',
                      animationDuration: '0.2s',
                      animationTimingFunction: 'ease-out',
                      animationDelay: '0ms',
                    } : {
                      animationDelay: undefined,
                      animationName: undefined,
                      animationDuration: undefined,
                      animationTimingFunction: undefined,
                      animationFillMode: undefined,
                    }
                  }
                >
                  {/* 冰块覆盖层 */}
                  {cell.obstacle === 'ice' && !isRemoving && (
                    <div className="absolute inset-0 rounded-lg z-[3] overflow-hidden"
                      style={{
                        background: 'linear-gradient(135deg, rgba(150,230,255,0.55) 0%, rgba(100,200,255,0.3) 50%, rgba(180,240,255,0.5) 100%)',
                        boxShadow: 'inset 0 0 8px rgba(100,200,255,0.6), inset 0 0 2px rgba(255,255,255,0.8)',
                        border: '1.5px solid rgba(150,220,255,0.7)',
                      }}
                    >
                      {/* 冰裂纹装饰 */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-base drop-shadow-md opacity-80" style={{ filter: 'brightness(1.2)' }}>🧊</span>
                      </div>
                      {/* 顶部高光 */}
                      <div className="absolute top-0 left-1 right-1 h-1.5 rounded-b"
                        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.7), transparent)' }}
                      />
                    </div>
                  )}

                  {/* 锁链覆盖层 */}
                  {cell.obstacle === 'chain' && !isRemoving && (
                    <div className="absolute inset-0 rounded-lg z-[3] overflow-hidden"
                      style={{
                        background: 'linear-gradient(135deg, rgba(80,80,80,0.5) 0%, rgba(50,50,50,0.4) 50%, rgba(100,100,100,0.5) 100%)',
                        boxShadow: 'inset 0 0 6px rgba(0,0,0,0.5)',
                        border: '2px solid rgba(160,160,160,0.6)',
                      }}
                    >
                      {/* 锁链图标 - 居中大号 */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-lg drop-shadow-lg" style={{ filter: 'brightness(0.9)' }}>⛓️</span>
                      </div>
                      {/* 四角锁链装饰 */}
                      <span className="absolute top-0 left-0 text-[8px]">🔗</span>
                      <span className="absolute top-0 right-0 text-[8px]">🔗</span>
                      <span className="absolute bottom-0 left-0 text-[8px]">🔗</span>
                      <span className="absolute bottom-0 right-0 text-[8px]">🔗</span>
                    </div>
                  )}

                  {/* 方块内容 */}
                  {!isHidden && (
                    <span className="relative z-[1]">{TILE_EMOJI[cell.tile as TileType]}</span>
                  )}

                  {/* 特殊标记 */}
                  {hasSpecial && !isRemoving && !isHidden && (
                    <span className="absolute -top-0.5 -right-0.5 text-[10px] leading-none z-[2] drop-shadow">
                      {SPECIAL_EMOJI[cell.special]}
                    </span>
                  )}

                  {/* 高亮光效 */}
                  {isMatched && !isHidden && (
                    <div className={`absolute inset-0 rounded-lg ${TILE_GLOW[cell.tile as TileType] || 'shadow-white/40'} shadow-lg animate-ping opacity-50`} />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* 飘字层 */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {floatingTexts.map(ft => (
            <div
              key={ft.id}
              className="absolute font-bold text-sm animate-floatUp"
              style={{
                left: ft.x,
                top: ft.y,
                color: ft.color,
                textShadow: '0 1px 3px rgba(0,0,0,0.8)',
              }}
            >
              {ft.text}
            </div>
          ))}
        </div>

        {/* 粒子层 */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {particles.map(p => (
            <span
              key={p.id}
              className="absolute text-sm"
              style={{
                left: p.x,
                top: p.y,
                opacity: p.life,
                transform: `scale(${p.life})`,
              }}
            >
              {p.emoji}
            </span>
          ))}
        </div>

        {/* 连击提示 */}
        {comboText && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-3xl font-black text-yellow-400 animate-comboPop drop-shadow-lg">
              {comboText}
            </span>
          </div>
        )}
      </div>

      {/* 提示 */}
      <div className="text-gray-400 text-xs text-center">
        {checkAllGoalsMet() ? '🎉 所有目标已达成！' :
          '交换相邻方块消除 · 4消生成⚡ · 5消生成🌈 · 特殊组合更强！'}
      </div>
    </div>
  );
}
