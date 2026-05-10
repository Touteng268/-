/**
 * 每日答题 - 重构后使用Action层
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useGameEvents } from '@/hooks/useGameEvents';
import { recordAnswer, completeDaily, closeDaily } from '@/actions/daily';

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const SAMPLE_QUESTIONS = [
  { id: 'q1', question: '以下哪位神明是希腊神话中的众神之王？', options: ['波塞冬', '哈迪斯', '宙斯', '阿波罗'], correct: 2, explanation: '宙斯是希腊神话中的众神之王，掌管天空和雷电。' },
  { id: 'q2', question: '北欧神话中，彩虹桥连接着哪两个世界？', options: ['阿斯加德与中庭', '尼福尔海姆与穆斯贝尔海姆', '约顿海姆与华纳海姆', '海姆冥界与尼德威格儿'], correct: 0, explanation: '彩虹桥比弗罗斯特连接着阿斯加德（诸神国度）和中庭（人类世界）。' },
  { id: 'q3', question: '中国神话中，开天辟地的巨人是谁？', options: ['伏羲', '女娲', '盘古', '神农'], correct: 2, explanation: '盘古是中国神话中开天辟地的始祖神。' },
  { id: 'q4', question: '埃及神话中，死神阿努比斯掌管什么？', options: ['天空', '太阳', '亡灵审判', '风暴'], correct: 2, explanation: '阿努比斯是埃及神话中的死神和丧葬之神。' },
  { id: 'q5', question: '日本神话中，天照大神最重要的神器是什么？', options: ['八咫镜', '天丛云剑', '八尺琼勾玉', '灵剑'], correct: 2, explanation: '八尺琼勾玉是天照大神传给后代的三大神器之一。' },
];

export function DailyQuestion() {
  const { execute } = useGameEvents();
  
  const correctStreak = useGameStore((s) => s.correctStreak);
  const lastDailyDate = useGameStore((s) => s.lastDailyDate);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];
  const alreadyCompleted = lastDailyDate === today;
  
  const currentQuestion = SAMPLE_QUESTIONS[currentIndex];
  const isLastQuestion = currentIndex === SAMPLE_QUESTIONS.length - 1;
  
  const handleAnswer = (index: number) => {
    if (showResult) return;
    
    setSelectedAnswer(index);
    setShowResult(true);
    
    const correct = index === currentQuestion.correct;
    setIsCorrect(correct);
    
    execute((state) => recordAnswer(correct, state));
  };
  
  const handleNext = () => {
    if (isLastQuestion) {
      execute((state) => completeDaily(state));
    } else {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setIsCorrect(false);
    }
  };
  
  const handleGoBack = () => {
    execute((state) => closeDaily(state));
  };
  
  if (alreadyCompleted) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-30 bg-mythic-dark flex items-center justify-center">
        <div className="text-center p-8">
          <span className="text-8xl">✅</span>
          <h2 className="text-2xl font-bold text-white mt-6 mb-4">今日已完成</h2>
          <p className="text-white/60 mb-8">明天再来答题吧！</p>
          <button onClick={handleGoBack} className="px-6 py-3 rounded-xl bg-white/10 text-white">返回</button>
        </div>
      </motion.div>
    );
  }
  
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-30 bg-mythic-dark overflow-y-auto">
      <div className="sticky top-0 z-10 p-4 bg-mythic-dark/95 backdrop-blur-lg border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleGoBack} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
              <BackIcon />
            </button>
            <h1 className="text-xl font-bold text-white">每日答题</h1>
          </div>
          <div className="px-4 py-2 rounded-full bg-mythic-gold/20 border border-mythic-gold/30">
            <span className="text-mythic-gold font-bold">{correctStreak}</span>
            <span className="text-white/60 text-sm ml-1">连对</span>
          </div>
        </div>
        <div className="flex justify-center gap-2 mt-4">
          {SAMPLE_QUESTIONS.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i < currentIndex ? 'bg-mythic-gold' : i === currentIndex ? 'bg-white' : 'bg-white/20'}`} />
          ))}
        </div>
      </div>
      
      <div className="p-6 max-w-lg mx-auto">
        <motion.div key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="mb-8">
          <div className="text-sm text-white/50 mb-2">第 {currentIndex + 1} / {SAMPLE_QUESTIONS.length} 题</div>
          <h2 className="text-xl font-bold text-white leading-relaxed">{currentQuestion.question}</h2>
        </motion.div>
        
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrectAnswer = index === currentQuestion.correct;
            
            let bgClass = 'bg-white/5 hover:bg-white/10';
            let borderClass = 'border-white/10';
            let textClass = 'text-white';
            
            if (showResult) {
              if (isCorrectAnswer) { bgClass = 'bg-green-500/20'; borderClass = 'border-green-500'; textClass = 'text-green-400'; }
              else if (isSelected && !isCorrect) { bgClass = 'bg-red-500/20'; borderClass = 'border-red-500'; textClass = 'text-red-400'; }
            } else if (isSelected) { bgClass = 'bg-mythic-gold/20'; borderClass = 'border-mythic-gold'; }
            
            return (
              <motion.button
                key={index}
                whileHover={!showResult ? { scale: 1.02 } : {}}
                whileTap={!showResult ? { scale: 0.98 } : {}}
                onClick={() => handleAnswer(index)}
                disabled={showResult}
                className={`w-full p-4 rounded-xl border ${borderClass} ${bgClass} transition-all text-left flex items-center gap-3`}
              >
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  showResult && isCorrectAnswer ? 'bg-green-500 text-white' :
                  showResult && isSelected && !isCorrect ? 'bg-red-500 text-white' :
                  'bg-white/10 text-white/60'
                }`}>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className={`flex-1 ${textClass}`}>{option}</span>
                {showResult && isCorrectAnswer && <span className="text-green-400">✓</span>}
                {showResult && isSelected && !isCorrect && <span className="text-red-400">✗</span>}
              </motion.button>
            );
          })}
        </div>
        
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-6 p-4 rounded-xl ${isCorrect ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-lg ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>{isCorrect ? '✓ 回答正确！' : '✗ 回答错误'}</span>
            </div>
            <p className="text-sm text-white/70">{currentQuestion.explanation}</p>
          </motion.div>
        )}
        
        {showResult && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleNext}
            className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-mythic-gold to-yellow-500 text-mythic-dark font-bold"
          >
            {isLastQuestion ? '完成答题' : '下一题'}
          </motion.button>
        )}
        
        {correctStreak >= 5 && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 p-4 rounded-xl bg-mythic-gold/20 border border-mythic-gold/30 text-center">
            <span className="text-2xl">🏆</span>
            <p className="text-mythic-gold font-bold mt-2">成就解锁：学识渊博</p>
            <p className="text-sm text-white/60 mt-1">连续答对5道题！</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default DailyQuestion;
