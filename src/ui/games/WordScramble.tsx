/**
 * 文字解密游戏 - 北美
 * 打乱的神话名词重新排列，限时猜出原词
 */

import { useState, useEffect, useCallback } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from '../VictoryModal';

interface WordPuzzle {
  original: string;
  scrambled: string;
  hint: string;
  category: string;
}

const WORD_POOL: WordPuzzle[] = [
  { original: '图腾柱', scrambled: '', hint: '北美原住民的雕刻艺术', category: '建筑' },
  { original: '风之灵', scrambled: '', hint: '大地深处的低语者', category: '人物' },
  { original: '玉米母', scrambled: '', hint: '赐予人类粮食的女神', category: '人物' },
  { original: '大峡谷', scrambled: '', hint: '大地的伤口，风神的杰作', category: '地标' },
  { original: '黄石', scrambled: '', hint: '间歇泉与彩池之地', category: '地标' },
  { original: '万物有灵', scrambled: '', hint: '北美原住民的核心信仰', category: '概念' },
  { original: '造物主', scrambled: '', hint: '创造一切的伟大存在', category: '人物' },
  { original: '雷鸟', scrambled: '', hint: '拍翅生雷的神鸟', category: '生物' },
  { original: '捕梦网', scrambled: '', hint: '过滤噩梦的神秘网饰', category: '器物' },
  { original: '烟斗', scrambled: '', hint: '与神灵沟通的神圣器具', category: '器物' },
  { original: '羽蛇', scrambled: '', hint: '中美洲的主神之一', category: '生物' },
  { original: '祭祀', scrambled: '', hint: '向神明献上供品', category: '概念' },
];

// 打乱字符
const scramble = (word: string): string => {
  const chars = word.split('');
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  // 如果打乱后和原来一样，再打乱一次
  if (chars.join('') === word && chars.length > 1) {
    [chars[0], chars[1]] = [chars[1], chars[0]];
  }
  return chars.join('');
};

const initPuzzles = (floor: number): WordPuzzle[] => {
  const count = Math.min(3 + Math.floor(floor / 3), 6); // 3-6题
  const shuffled = [...WORD_POOL].sort(() => Math.random() - 0.5).slice(0, count);
  return shuffled.map(p => ({ ...p, scrambled: scramble(p.original) }));
};

export default function WordScramble() {
  const {
    currentTower,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const floor = currentTower.floor;
  const [puzzles, setPuzzles] = useState<WordPuzzle[]>(() => initPuzzles(floor));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [hintsUsed, setHintsUsed] = useState(0);

  useEffect(() => {
    if (currentTower.isPlaying) {
      setPuzzles(initPuzzles(floor));
      setCurrentIdx(0);
      setInput('');
      setScore(0);
      setIsComplete(false);
      setFeedback(null);
      setShowHint(false);
      setTimeLeft(30);
      setHintsUsed(0);
    }
  }, [floor, currentTower.isPlaying]);

  // 倒计时
  useEffect(() => {
    if (isComplete || feedback) return;
    if (timeLeft <= 0) {
      setFeedback('wrong');
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isComplete, feedback]);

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

  const handleSubmit = useCallback(() => {
    if (feedback) return;
    const puzzle = puzzles[currentIdx];
    if (input.trim() === puzzle.original) {
      setFeedback('correct');
      setScore(s => s + 1);
    } else {
      setFeedback('wrong');
    }
  }, [input, puzzles, currentIdx, feedback]);

  const handleNext = useCallback(() => {
    const newScore = score + (feedback === 'correct' ? 0 : 0);
    const passThreshold = Math.ceil(puzzles.length * 0.6); // 60%及格

    if (currentIdx + 1 >= puzzles.length) {
      // 最后一题
      const finalScore = score + (feedback === 'correct' ? 0 : 0);
      if (finalScore >= passThreshold) {
        handleVictory();
      } else {
        setIsComplete(true);
      }
    } else {
      setCurrentIdx(i => i + 1);
      setInput('');
      setFeedback(null);
      setShowHint(false);
      setTimeLeft(Math.max(15, 30 - floor * 2));
    }
  }, [currentIdx, puzzles.length, score, feedback, handleVictory]);

  const puzzle = puzzles[currentIdx];
  if (!puzzle) return null;

  const passThreshold = Math.ceil(puzzles.length * 0.6);
  const passed = score >= passThreshold;
  const failed = isComplete && !passed;

  return (
    <div className="flex flex-col items-center gap-4 select-none">
      <VictoryModal />

      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🦅 第 {floor} 层</div>
        <div className="text-yellow-400 text-sm">✅ {score}/{puzzles.length}</div>
        <div className="text-white text-sm">及格: {passThreshold}</div>
      </div>

      {/* 进度条 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">解密</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all bg-amber-400"
              style={{ width: `${((currentIdx + (feedback ? 1 : 0)) / puzzles.length) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-400">{currentIdx + 1}/{puzzles.length}</span>
        </div>
      </div>

      {!isComplete && (
        <>
          {/* 打乱的字 */}
          <div className="w-full max-w-md bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-5 border border-amber-500/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs bg-amber-700/50 text-amber-300 px-2 py-1 rounded">{puzzle.category}</span>
              <span className={`text-sm font-bold ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
                ⏱️ {timeLeft}s
              </span>
            </div>

            {/* 打乱的字符 */}
            <div className="flex gap-2 flex-wrap justify-center mb-4">
              {puzzle.scrambled.split('').map((char, i) => (
                <span key={i} className="w-10 h-10 flex items-center justify-center bg-gray-700 rounded-lg text-xl font-bold text-amber-400 border border-amber-500/30">
                  {char}
                </span>
              ))}
            </div>

            {/* 提示 */}
            {showHint && (
              <p className="text-xs text-amber-300/70 text-center mb-3">💡 {puzzle.hint}</p>
            )}

            {/* 输入框 */}
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                disabled={feedback !== null}
                placeholder="输入原词..."
                className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-amber-400 focus:outline-none"
              />
              {!feedback && (
                <button onClick={handleSubmit} className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold transition-colors">
                  确认
                </button>
              )}
            </div>

            {/* 反馈 */}
            {feedback && (
              <div className="mt-3 text-center">
                <p className={`text-sm font-bold ${feedback === 'correct' ? 'text-green-400' : 'text-red-400'}`}>
                  {feedback === 'correct' ? '✅ 回答正确！' : `❌ 正确答案: ${puzzle.original}`}
                </p>
                <button onClick={handleNext} className="mt-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-bold transition-colors">
                  {currentIdx + 1 >= puzzles.length ? '查看结果' : '下一题 →'}
                </button>
              </div>
            )}

            {/* 提示按钮 */}
            {!showHint && !feedback && (
              <button
                onClick={() => { setShowHint(true); setHintsUsed(h => h + 1); }}
                className="mt-2 text-xs text-amber-400 hover:text-amber-300"
              >
                💡 需要提示？
              </button>
            )}
          </div>
        </>
      )}

      {/* 失败 */}
      {failed && (
        <div className="text-center">
          <p className="text-red-400 font-bold mb-2">❌ 答对 {score}/{puzzles.length}，未达及格线 {passThreshold}</p>
          <button
            onClick={() => {
              setPuzzles(initPuzzles(floor));
              setCurrentIdx(0);
              setInput('');
              setScore(0);
              setIsComplete(false);
              setFeedback(null);
              setShowHint(false);
              setTimeLeft(30);
              setHintsUsed(0);
            }}
            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-bold transition-colors"
          >
            🔄 重新挑战
          </button>
        </div>
      )}

      <div className="text-gray-400 text-xs text-center">
        {isComplete && passed ? '🎉 解密完成！' : '将打乱的字重新排列成正确的神话名词'}
      </div>
    </div>
  );
}
