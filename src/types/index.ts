/**
 * 游戏事件类型定义
 */

export type GameEvent =
  | { type: 'FLY_TO_COUNTRY'; countryId: string }
  | { type: 'SHOW_STORY_CARD'; storyType: 'character' | 'landmark'; id: string }
  | { type: 'CLOSE_STORY_MODAL' }
  | { type: 'COLLECT_SUCCESS'; collectedId: string; collectedType: 'character' | 'landmark' | 'country'; name: string }
  | { type: 'UNLOCK_HIDDEN'; hiddenId: string; name: string }
  | { type: 'PLAY_SFX'; sfxId: string }
  | { type: 'PLAY_BGM'; bgmId: string }
  | { type: 'SHOW_TOAST'; message: string }
  | { type: 'UNLOCK_ACHIEVEMENT'; achievementId: string; name: string }
  | { type: 'OPEN_COLLECTION' }
  | { type: 'CLOSE_COLLECTION' }
  | { type: 'OPEN_DAILY' }
  | { type: 'CLOSE_DAILY' }
  | { type: 'OPEN_EXPLORATION' }
  | { type: 'CLOSE_EXPLORATION' }
  | { type: 'DAILY_ANSWER_CORRECT' }
  | { type: 'DAILY_ANSWER_WRONG' }
  | { type: 'UPDATE_EARTH_ROTATION'; rotation: { x: number; y: number } };

export type ActionResult = {
  newState: Record<string, any>;
  events: GameEvent[];
};

/**
 * 游戏状态接口（用于Action层）
 */
export interface GameStateForAction {
  collectedCharacters: string[];
  collectedLandmarks: string[];
  collectedCountries: string[];
  unlockedHidden: string[];
  correctStreak: number;
  totalCorrect: number;
  totalAnswered: number;
  lastDailyDate: string | null;
  dailyCompleted: boolean;
  explorationGamesPlayed: number;
}
