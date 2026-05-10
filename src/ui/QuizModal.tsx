/**
 * 强制答题弹窗
 * 每点亮3个地点后触发
 */

import { useState, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import landmarksData from '@/data/landmarks.json';

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// 生成答题
const generateQuestion = (): Question => {
  const type = Math.random() > 0.5 ? 'character' : 'landmark';
  
  if (type === 'character') {
    const characters = charactersData as any[];
    const randomChar = characters[Math.floor(Math.random() * characters.length)];
    const otherChars = characters.filter(c => c.id !== randomChar.id).slice(0, 3);
    const options = [randomChar.name, ...otherChars.map(c => c.name)].sort(() => Math.random() - 0.5);
    
    return {
      question: `以下哪个是「${randomChar.name}」所属的文化？`,
      options,
      correctIndex: options.indexOf(randomChar.name),
      explanation: `${randomChar.name}是${randomChar.countryId}文化中的神话人物。`,
    };
  } else {
    const landmarks = landmarksData as any[];
    const randomLandmark = landmarks[Math.floor(Math.random() * landmarks.length)];
    const otherLandmarks = landmarks.filter(l => l.id !== randomLandmark.id).slice(0, 3);
    const options = [randomLandmark.name, ...otherLandmarks.map(l => l.name)].sort(() => Math.random() - 0.5);
    
    return {
      question: `「${randomLandmark.name}」位于哪个地区？`,
      options,
      correctIndex: options.indexOf(randomLandmark.name),
      explanation: randomLandmark.description,
    };
  }
};

export default function QuizModal() {
  const { showQuizModal, closeQuiz } = useGameStore();
  const [question, setQuestion] = useState<Question | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (showQuizModal) {
      setQuestion(generateQuestion());
      setSelectedIndex(null);
      setShowResult(false);
      setTimeLeft(15);
    }
  }, [showQuizModal]);

  useEffect(() => {
    if (showQuizModal && timeLeft > 0 && !showResult) {
      const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !showResult) {
      // 超时自动答错
      setShowResult(true);
    }
  }, [showQuizModal, timeLeft, showResult]);

  const handleAnswer = (index: number) => {
    if (showResult) return;
    setSelectedIndex(index);
    setShowResult(true);
  };

  const handleClose = () => {
    closeQuiz();
  };

  if (!showQuizModal || !question) return null;

  const isCorrect = selectedIndex === question.correctIndex;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-6 max-w-md w-full border border-gray-700 shadow-2xl">
        {/* 标题 */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">📝</div>
          <h2 className="text-xl font-bold text-white">知识问答</h2>
          <p className="text-gray-400 text-sm mt-1">
            每点亮3个地点，触发一次挑战！
          </p>
        </div>

        {/* 倒计时 */}
        <div className="flex justify-center mb-4">
          <div className={`text-3xl font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-yellow-400'}`}>
            {timeLeft}
          </div>
        </div>

        {/* 问题 */}
        <div className="bg-gray-700/50 rounded-lg p-4 mb-6">
          <p className="text-white text-lg text-center">{question.question}</p>
        </div>

        {/* 选项 */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => {
            let bgClass = 'bg-gray-700 hover:bg-gray-600';
            let borderClass = 'border-gray-600';
            
            if (showResult) {
              if (index === question.correctIndex) {
                bgClass = 'bg-green-600';
                borderClass = 'border-green-500';
              } else if (index === selectedIndex && !isCorrect) {
                bgClass = 'bg-red-600';
                borderClass = 'border-red-500';
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                disabled={showResult}
                className={`w-full p-4 rounded-lg border-2 text-white text-left transition-all ${bgClass} ${borderClass} ${showResult ? 'cursor-default' : 'hover:scale-[1.02]'}`}
              >
                <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span>
                {option}
                {showResult && index === question.correctIndex && (
                  <span className="float-right">✓</span>
                )}
              </button>
            );
          })}
        </div>

        {/* 结果 */}
        {showResult && (
          <div className="mb-6">
            <div className={`text-center py-3 rounded-lg mb-4 ${isCorrect ? 'bg-green-900/50' : 'bg-red-900/50'}`}>
              <p className={`text-xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                {isCorrect ? '🎉 回答正确！' : '😢 回答错误'}
              </p>
            </div>
            
            <div className="bg-blue-900/30 rounded-lg p-4">
              <p className="text-blue-300 text-sm">
                <span className="font-bold">解析：</span>
                {question.explanation}
              </p>
            </div>
          </div>
        )}

        {/* 关闭按钮 */}
        <button
          onClick={handleClose}
          className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold transition-colors"
        >
          {showResult ? '继续探索' : '跳过'}
        </button>
      </div>
    </div>
  );
}
