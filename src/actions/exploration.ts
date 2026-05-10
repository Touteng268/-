/**
 * 探索游戏相关行动
 */

import { ActionResult, GameEvent } from '@/types';
import { GameStateForAction } from '@/types';

/**
 * 打开探索游戏
 */
export function openExploration(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      ui: { isExplorationOpen: true }
    },
    events: [
      { type: 'OPEN_EXPLORATION' }
    ]
  };
}

/**
 * 关闭探索游戏
 */
export function closeExploration(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      ui: { isExplorationOpen: false }
    },
    events: [
      { type: 'CLOSE_EXPLORATION' }
    ]
  };
}

/**
 * 完成探索游戏
 */
export function completeExploration(
  score: number,
  currentState: GameStateForAction
): ActionResult {
  const newCount = currentState.explorationGamesPlayed + 1;
  const events: GameEvent[] = [
    { type: 'CLOSE_EXPLORATION' },
    { type: 'SHOW_TOAST', message: `游戏完成！得分：${score}` }
  ];

  // 检查冒险家成就（完成5次探索游戏）
  if (newCount === 5) {
    events.push({ type: 'UNLOCK_ACHIEVEMENT', achievementId: 'adventurer', name: '冒险家' });
  }

  return {
    newState: {
      explorationGamesPlayed: newCount,
    },
    events,
  };
}
