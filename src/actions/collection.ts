/**
 * 图鉴相关行动
 */

import { ActionResult } from '@/types';
import { GameStateForAction } from '@/types';

/**
 * 打开图鉴
 */
export function openCollection(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      ui: { isCollectionOpen: true }
    },
    events: [
      { type: 'OPEN_COLLECTION' }
    ]
  };
}

/**
 * 关闭图鉴
 */
export function closeCollection(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      ui: { isCollectionOpen: false }
    },
    events: [
      { type: 'CLOSE_COLLECTION' }
    ]
  };
}

/**
 * 重置游戏进度
 */
export function resetProgress(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      collectedCharacters: [],
      collectedLandmarks: [],
      collectedCountries: [],
      unlockedHidden: [],
      correctStreak: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      lastDailyDate: null,
      dailyCompleted: false,
      explorationGamesPlayed: 0,
    },
    events: [
      { type: 'SHOW_TOAST', message: '进度已重置' }
    ]
  };
}
