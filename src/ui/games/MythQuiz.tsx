/**
 * 神话问答游戏 - 中东
 * 根据提示猜神话人物/地点，答对得分
 */

import { useState, useEffect, useCallback } from 'react';
import { useGameStore, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';
import VictoryModal from '../VictoryModal';

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  symbol: string;
}

const QUESTION_POOL: Question[] = [
  { question: '埃及太阳神是谁？', options: ['阿努比斯', '拉', '荷鲁斯', '奥西里斯'], correctIndex: 1, hint: '他每天驾船穿越天空', symbol: '☀️' },
  { question: '哪位神明掌管冥界？', options: ['荷鲁斯', '塞特', '奥西里斯', '托特'], correctIndex: 2, hint: '他被弟弟谋害后成为冥界之王', symbol: '💀' },
  { question: '金字塔是为谁建造的？', options: ['祭司', '法老', '商人', '士兵'], correctIndex: 1, hint: '埃及的最高统治者', symbol: '🔺' },
  { question: '吉尔伽美什在寻找什么？', options: ['财富', '永生', '权力', '爱情'], correctIndex: 1, hint: '人类最古老的追求', symbol: '⏳' },
  { question: '马尔杜克的武器是什么？', options: ['长矛', '弓箭', '风暴之网', '闪电'], correctIndex: 2, hint: '他用它击败了提亚玛特', symbol: '🌪️' },
  { question: '伊什塔尔是什么神？', options: ['战争之神', '爱与战争女神', '智慧之神', '死亡之神'], correctIndex: 1, hint: '她下了冥界又回来了', symbol: '⭐' },
  { question: '荷鲁斯的头是什么动物？', options: ['豺', '鹰', '猫', '蛇'], correctIndex: 1, hint: '天空之眼', symbol: '🦅' },
  { question: '阿努比斯的头是什么动物？', options: ['鹰', '猫', '豺', '鳄鱼'], correctIndex: 2, hint: '他负责称量心脏', symbol: '🐕' },
  { question: '木乃伊制作的目的是什么？', options: ['祭祀', '保存身体供来世使用', '展示权力', '防腐实验'], correctIndex: 1, hint: '埃及人相信死后有来世', symbol: '🧟' },
  { question: '两河流域又称什么？', options: ['美索不达米亚', '巴比伦尼亚', '苏美尔', '阿卡德'], correctIndex: 0, hint: '意为"两河之间的土地"', symbol: '🌊' },
  { question: '狮身人面像叫什么？', options: ['阿努比斯', '斯芬克斯', '奇美拉', '格里芬'], correctIndex: 1, hint: '她会出谜语', symbol: '🦁' },
  { question: '楔形文字是哪个文明发明的？', options: ['埃及', '苏美尔', '波斯', '希腊'], correctIndex: 1, hint: '在泥板上书写', symbol: '📝' },
];

export default function MythQuiz() {
  const {
    currentTower,
    selectedContinent,
    lightUpLocation,
    unlockCharacter,
    unlockLandmark,
    clearFloor,
  } = useGameStore();

  const floor = currentTower.floor;
  // 每层5题，及格线3/5，7层以上4/5
  const questionsPerRound = 5;
  const passThreshold = floor >= 7 ? 4 : 3;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);

  // 初始化题目
  useEffect(() => {
    if (currentTower.isPlaying) {
      const shuffled = [...QUESTION_POOL].sort(() => Math.random() - 0.5);
      setQuestions(shuffled.slice(0, questionsPerRound));
      setCurrentQ(0);
      setScore(0);
      setSelectedAnswer(null);
      setShowHint(false);
      setIsAnswered(false);
      setIsComplete(false);
      setTimeLeft(15);
    }
  }, [floor, currentTower.isPlaying]);

  // 倒计时
  useEffect(() => {
    if (isComplete || isAnswered || currentQ >= questions.length) return;
    if (timeLeft <= 0) {
      setIsAnswered(true);
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, isComplete, isAnswered, currentQ, questions.length]);

  const handleAnswer = useCallback((index: number) => {
    if (isAnswered) return;
    setSelectedAnswer(index);
    setIsAnswered(true);
    const isCorrect = index === questions[currentQ]?.correctIndex;
    if (isCorrect) setScore(s => s + 1);
  }, [isAnswered, currentQ, questions]);

  const handleNext = useCallback(() => {
    if (currentQ + 1 >= questions.length) {
      // 完成所有题目
      setIsComplete(true);
      const finalScore = score + (selectedAnswer === questions[currentQ]?.correctIndex ? 0 : 0);
      const passed = finalScore >= passThreshold;

      if (passed) {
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
        setTimeout(() => useGameStore.getState().showVictory(), 500);
      }
    } else {
      setCurrentQ(q => q + 1);
      setSelectedAnswer(null);
      setShowHint(false);
      setIsAnswered(false);
      setTimeLeft(Math.max(10, 15 - floor));
    }
  }, [currentQ, questions, score, selectedAnswer, passThreshold, floor, selectedContinent, unlockCharacter, unlockLandmark, lightUpLocation, clearFloor]);

  if (questions.length === 0) return null;

  const q = questions[currentQ];
  const isCorrect = selectedAnswer === q?.correctIndex;
  const passed = score >= passThreshold;
  const failed = isComplete && !passed;

  return (
    <div className="flex flex-col items-center gap-4 select-none">
      <VictoryModal />

      <div className="flex items-center justify-between w-full max-w-md px-2">
        <div className="text-base font-bold text-white">🏛️ 第 {floor} 层</div>
        <div className="text-yellow-400 text-sm">✅ {score}/{questionsPerRound}</div>
        <div className="text-white text-sm">及格线: {passThreshold}/{questionsPerRound}</div>
      </div>

      {/* 进度 */}
      <div className="w-full max-w-md bg-gray-800/60 rounded-lg p-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-300">进度</span>
          <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all bg-amber-400" style={{ width: `${((currentQ + (isAnswered ? 1 : 0)) / questionsPerRound) * 100}%` }} />
          </div>
          <span className="text-xs text-gray-400">{currentQ + 1}/{questionsPerRound}</span>
        </div>
      </div>

      {!isComplete ? (
        <>
          {/* 题目卡片 */}
          <div className="w-full max-w-md bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-5 border border-amber-500/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{q.symbol}</span>
              <span className={`text-sm font-bold ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
                ⏱️ {timeLeft}s
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-4">{q.question}</h3>

            {/* 选项 */}
            <div className="space-y-2">
              {q.options.map((opt, i) => {
                let btnClass = 'bg-gray-700/50 border-gray-600 hover:border-amber-400/60 hover:bg-gray-700';
                if (isAnswered) {
                  if (i === q.correctIndex) btnClass = 'bg-green-700/50 border-green-400';
                  else if (i === selectedAnswer && !isCorrect) btnClass = 'bg-red-700/50 border-red-400';
                }
                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    disabled={isAnswered}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${btnClass} ${!isAnswered ? 'cursor-pointer active:scale-[0.98]' : ''}`}
                  >
                    <span className="text-white">{String.fromCharCode(65 + i)}. {opt}</span>
                  </button>
                );
              })}
            </div>

            {/* 提示 */}
            {!showHint && !isAnswered && (
              <button onClick={() => setShowHint(true)} className="mt-3 text-xs text-amber-400 hover:text-amber-300">
                💡 需要提示？
              </button>
            )}
            {showHint && !isAnswered && (
              <p className="mt-3 text-xs text-amber-300/70">💡 {q.hint}</p>
            )}

            {/* 答题反馈 */}
            {isAnswered && (
              <div className="mt-3">
                <p className={`text-sm font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {isCorrect ? '✅ 回答正确！' : `❌ 正确答案是: ${q.options[q.correctIndex]}`}
                </p>
                <button onClick={handleNext} className="mt-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-bold transition-colors">
                  {currentQ + 1 >= questions.length ? '查看结果' : '下一题 →'}
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="text-center">
          {passed ? (
            <p className="text-green-400 font-bold text-xl">🎉 答题通过！{score}/{questionsPerRound}</p>
          ) : (
            <>
              <p className="text-red-400 font-bold text-xl mb-2">❌ 未达及格线 {score}/{questionsPerRound}</p>
              <button
                onClick={() => {
                  const shuffled = [...QUESTION_POOL].sort(() => Math.random() - 0.5);
                  setQuestions(shuffled.slice(0, questionsPerRound));
                  setCurrentQ(0);
                  setScore(0);
                  setSelectedAnswer(null);
                  setShowHint(false);
                  setIsAnswered(false);
                  setIsComplete(false);
                  setTimeLeft(15);
                }}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-bold transition-colors"
              >
                🔄 重新挑战
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
