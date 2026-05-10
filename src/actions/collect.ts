/**
 * 收集相关行动
 */

import { ActionResult, GameEvent } from '@/types';
import { GameStateForAction } from '@/types';
import charactersData from '@/data/characters.json';
import landmarksData from '@/data/landmarks.json';
import countriesData from '@/data/countries.json';

/**
 * 收集人物故事
 */
export function collectCharacter(
  characterId: string,
  currentState: GameStateForAction
): ActionResult {
  // 已收集检查
  if (currentState.collectedCharacters.includes(characterId)) {
    return { newState: {}, events: [] };
  }

  const character = (charactersData as any[]).find(c => c.id === characterId);
  if (!character) {
    return { newState: {}, events: [] };
  }

  const newCollected = [...currentState.collectedCharacters, characterId];
  const events: GameEvent[] = [
    { type: 'COLLECT_SUCCESS', collectedId: characterId, collectedType: 'character', name: character.name },
    { type: 'PLAY_SFX', sfxId: 'collect' },
    { type: 'SHOW_TOAST', message: `收集了 ${character.name}` }
  ];

  // 检查是否解锁国家（收集1个即解锁）
  const country = (countriesData as any[]).find(c => 
    c.characterIds?.includes(characterId)
  );
  
  let newCollectedCountries = [...currentState.collectedCountries];
  if (country && !newCollectedCountries.includes(country.id)) {
    newCollectedCountries.push(country.id);
    events.push({ type: 'SHOW_TOAST', message: `解锁 ${country.name}！` });
  }

  // 检查是否解锁该国全部人物（解锁隐藏故事）
  let newUnlockedHidden = [...currentState.unlockedHidden];
  if (country) {
    const allCharsInCountry = country.characterIds || [];
    const collectedInCountry = allCharsInCountry.filter((id: string) => newCollected.includes(id));
    
    if (collectedInCountry.length === allCharsInCountry.length && country.hiddenStoryId) {
      if (!newUnlockedHidden.includes(country.hiddenStoryId)) {
        newUnlockedHidden.push(country.hiddenStoryId);
        events.push({ type: 'UNLOCK_HIDDEN', hiddenId: country.hiddenStoryId, name: country.hiddenStoryId });
      }
    }
  }

  // 检查初次收集成就
  if (newCollected.length === 1) {
    events.push({ type: 'UNLOCK_ACHIEVEMENT', achievementId: 'first_collect', name: '初次邂逅' });
  }

  // 检查神话大师成就
  const totalLandmarks = (landmarksData as any[]).length;
  if (newCollected.length === 35 && currentState.collectedLandmarks.length === totalLandmarks) {
    events.push({ type: 'UNLOCK_ACHIEVEMENT', achievementId: 'myth_master', name: '神话大师' });
  }

  return {
    newState: {
      collectedCharacters: newCollected,
      collectedCountries: newCollectedCountries,
      unlockedHidden: newUnlockedHidden,
    },
    events,
  };
}

/**
 * 收集建筑故事
 */
export function collectLandmark(
  landmarkId: string,
  currentState: GameStateForAction
): ActionResult {
  // 已收集检查
  if (currentState.collectedLandmarks.includes(landmarkId)) {
    return { newState: {}, events: [] };
  }

  const landmark = (landmarksData as any[]).find(l => l.id === landmarkId);
  if (!landmark) {
    return { newState: {}, events: [] };
  }

  const newCollected = [...currentState.collectedLandmarks, landmarkId];
  const events: GameEvent[] = [
    { type: 'COLLECT_SUCCESS', collectedId: landmarkId, collectedType: 'landmark', name: landmark.name },
    { type: 'PLAY_SFX', sfxId: 'collect' },
    { type: 'SHOW_TOAST', message: `收集了 ${landmark.name}` }
  ];

  // 检查是否解锁国家
  const country = (countriesData as any[]).find(c => 
    c.landmarkIds?.includes(landmarkId)
  );
  
  let newCollectedCountries = [...currentState.collectedCountries];
  if (country && !newCollectedCountries.includes(country.id)) {
    newCollectedCountries.push(country.id);
    events.push({ type: 'SHOW_TOAST', message: `解锁 ${country.name}！` });
  }

  // 检查神话大师成就
  const totalCharacters = (charactersData as any[]).length;
  if (currentState.collectedCharacters.length === totalCharacters && newCollected.length === 23) {
    events.push({ type: 'UNLOCK_ACHIEVEMENT', achievementId: 'myth_master', name: '神话大师' });
  }

  return {
    newState: {
      collectedLandmarks: newCollected,
      collectedCountries: newCollectedCountries,
    },
    events,
  };
}

/**
 * 打开故事卡片
 */
export function showStoryCard(
  storyType: 'character' | 'landmark',
  storyId: string,
  _currentState: GameStateForAction
): ActionResult {
  return {
    newState: {
      ui: {
        isStoryModalOpen: true,
        currentStoryType: storyType,
        currentStoryId: storyId,
      }
    },
    events: [
      { type: 'SHOW_STORY_CARD', storyType, id: storyId }
    ]
  };
}

/**
 * 关闭故事卡片
 */
export function closeStoryCard(_currentState: GameStateForAction): ActionResult {
  return {
    newState: {
      ui: {
        isStoryModalOpen: false,
        currentStoryType: null,
        currentStoryId: null,
      }
    },
    events: [
      { type: 'CLOSE_STORY_MODAL' }
    ]
  };
}
