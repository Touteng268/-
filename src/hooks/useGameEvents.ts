/**
 * 游戏事件处理 Hook
 * 连接Action层与Controller层
 */

import { useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { GameEvent, GameStateForAction } from '@/types';
import { earthController } from '@/controllers/EarthController';
import { uiController } from '@/controllers/UIController';
import { audioController } from '@/controllers/AudioController';
import countriesData from '@/data/countries.json';

/**
 * 处理单个事件
 */
function processEvent(event: GameEvent) {
  switch (event.type) {
    case 'FLY_TO_COUNTRY':
      // 飞往国家
      const country = (countriesData as any[]).find(c => c.id === event.countryId);
      if (country) {
        earthController.flyToCountry(country.center[0], country.center[1]);
      }
      break;

    case 'SHOW_STORY_CARD':
      // UI状态已在Store中更新，这里可以添加额外效果
      uiController.showStoryCard();
      break;

    case 'CLOSE_STORY_MODAL':
      uiController.hideStoryCard();
      break;

    case 'COLLECT_SUCCESS':
      // 播放收集音效
      audioController.playSfx('collect');
      // 播放成就解锁效果
      uiController.showToast(event.name + ' 已收集');
      break;

    case 'UNLOCK_HIDDEN':
      audioController.playSfx('success');
      uiController.showToast('解锁隐藏传说：' + event.name);
      break;

    case 'PLAY_SFX':
      audioController.playSfx(event.sfxId);
      break;

    case 'PLAY_BGM':
      audioController.playBgm(event.bgmId);
      break;

    case 'SHOW_TOAST':
      uiController.showToast(event.message);
      break;

    case 'UNLOCK_ACHIEVEMENT':
      audioController.playSfx('success');
      uiController.showAchievementUnlock(event.name);
      break;

    case 'OPEN_COLLECTION':
    case 'CLOSE_COLLECTION':
    case 'OPEN_DAILY':
    case 'CLOSE_DAILY':
    case 'OPEN_EXPLORATION':
    case 'CLOSE_EXPLORATION':
      // 这些事件由UI状态控制，控制器不需要额外操作
      break;

    case 'DAILY_ANSWER_CORRECT':
      audioController.playSfx('success');
      break;

    case 'DAILY_ANSWER_WRONG':
      audioController.playSfx('error');
      break;

    case 'UPDATE_EARTH_ROTATION':
      // 地球旋转由Three.js内部处理
      break;
  }
}

/**
 * 执行行动并处理事件
 */
export function useGameEvents() {
  const execute = useCallback((action: (state: GameStateForAction) => { newState: Record<string, any>; events: GameEvent[] }) => {
    // 获取当前状态
    const currentState: GameStateForAction = {
      collectedCharacters: useGameStore.getState().collectedCharacters,
      collectedLandmarks: useGameStore.getState().collectedLandmarks,
      collectedCountries: useGameStore.getState().collectedCountries,
      unlockedHidden: useGameStore.getState().unlockedHidden,
      correctStreak: useGameStore.getState().correctStreak,
      totalCorrect: useGameStore.getState().totalCorrect,
      totalAnswered: useGameStore.getState().totalAnswered,
      lastDailyDate: useGameStore.getState().lastDailyDate,
      dailyCompleted: useGameStore.getState().dailyCompleted,
      explorationGamesPlayed: useGameStore.getState().explorationGamesPlayed,
    };

    // 执行行动
    const { newState, events } = action(currentState);

    // 更新Store
    if (Object.keys(newState).length > 0) {
      useGameStore.setState(newState);
    }

    // 处理事件
    events.forEach(processEvent);

    return { newState, events };
  }, []);

  return { execute };
}

/**
 * 快捷方法：直接触发事件（不需要行动）
 */
export function useEmitEvent() {
  const emit = useCallback((event: GameEvent) => {
    processEvent(event);
  }, []);

  return { emit };
}
