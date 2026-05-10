/**
 * 每日答题相关行动
 */

import { ActionResult, GameEvent } from '@/types';
import { GameStateForAction } from '@/types';

/**
 * 打开每日答题
 */
export function openDaily(currentState: GameStateForAction): ActionResult {
  const today = new Date().toISOString().split('T')[0];
  const alreadyCompleted = currentState.lastDailyDate === today && currentState.dailyCompleted;

  if (alreadyCompleted) {
    return {
      newState: {},
      events: [
        { type: 'SHOW_TOAST', message: '今日已答完题，明天再来吧！' }
      ]
    };
  }

  return {
    newState: {
      ui: { isDailyOpen: true }
    },
    events: [
      { type: 'OPEN_DAILY' }
    ]
  };
}

/**
 * 关闭每日答题
 */
export function closeDaily(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      ui: { isDailyOpen: false }
    },
    events: [
      { type: 'CLOSE_DAILY' }
    ]
  };
}

/**
 * 记录答题结果
 */
export function recordAnswer(
  correct: boolean,
  currentState: GameStateForAction
): ActionResult {
  const today = new Date().toISOString().split('T')[0];
  const events: GameEvent[] = [];

  if (correct) {
    const newStreak = currentState.correctStreak + 1;
    const newTotalCorrect = currentState.totalCorrect + 1;
    
    events.push({ type: 'DAILY_ANSWER_CORRECT' });

    // 检查学识渊博成就（连续答对5题）
    if (newStreak === 5) {
      events.push({ type: 'UNLOCK_ACHIEVEMENT', achievementId: 'scholar', name: '学识渊博' });
    }

    return {
      newState: {
        correctStreak: newStreak,
        totalCorrect: newTotalCorrect,
        totalAnswered: currentState.totalAnswered + 1,
        lastDailyDate: today,
        dailyCompleted: true,
      },
      events,
    };
  } else {
    // 答错重置连续
    events.push({ type: 'DAILY_ANSWER_WRONG' });

    return {
      newState: {
        correctStreak: 0,
        totalAnswered: currentState.totalAnswered + 1,
        lastDailyDate: today,
        dailyCompleted: true,
      },
      events,
    };
  }
}

/**
 * 完成每日答题
 */
export function completeDaily(_currentState: GameStateForAction): ActionResult {
  const today = new Date().toISOString().split('T')[0];
  
  return {
    newState: {
      dailyCompleted: true,
      lastDailyDate: today,
    },
    events: [
      { type: 'CLOSE_DAILY' },
      { type: 'SHOW_TOAST', message: '今日答题完成！' }
    ]
  };
}
