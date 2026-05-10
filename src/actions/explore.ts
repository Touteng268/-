/**
 * 探索相关行动
 */

import { ActionResult } from '@/types';
import { GameStateForAction } from '@/types';
import countriesData from '@/data/countries.json';

/**
 * 进入国家详情
 */
export function enterCountry(
  countryId: string,
  currentState: GameStateForAction
): ActionResult {
  const country = (countriesData as any[]).find(c => c.id === countryId);
  if (!country) {
    return { newState: {}, events: [] };
  }

  // 检查国家是否解锁
  const isUnlocked = currentState.collectedCountries.includes(countryId);
  if (!isUnlocked) {
    return {
      newState: {},
      events: [
        { type: 'SHOW_TOAST', message: '请先收集该国的内容来解锁' }
      ]
    };
  }

  return {
    newState: {
      focusedCountryId: countryId,
    },
    events: [
      { type: 'FLY_TO_COUNTRY', countryId },
    ]
  };
}

/**
 * 返回地球视图
 */
export function returnToEarth(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      focusedCountryId: null,
    },
    events: []
  };
}

/**
 * 解锁国家
 */
export function unlockCountry(
  countryId: string,
  currentState: GameStateForAction
): ActionResult {
  if (currentState.collectedCountries.includes(countryId)) {
    return { newState: {}, events: [] };
  }

  const country = (countriesData as any[]).find(c => c.id === countryId);
  
  return {
    newState: {
      collectedCountries: [...currentState.collectedCountries, countryId],
    },
    events: country ? [
      { type: 'COLLECT_SUCCESS', collectedId: countryId, collectedType: 'country', name: country.name },
      { type: 'SHOW_TOAST', message: `解锁 ${country.name}！` }
    ] : []
  };
}
