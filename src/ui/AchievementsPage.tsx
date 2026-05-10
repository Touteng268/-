/**
 * 成就页面 - 展示所有成就及其解锁状态
 */

import { motion } from 'framer-motion';
import { useGameStore, Achievement } from '@/store/gameStore';

export default function AchievementsPage() {
  const { achievements, goBack, collectedCharacters, collectedLandmarks, totalMatch3Games, maxClearedFloor } = useGameStore();

  const unlockedCount = achievements.filter(a => a.unlockedAt).length;

  // 成就分类
  const categories = [
    { key: 'collection', name: '收藏', icon: '📦', filter: (a: Achievement) => ['first_collect', 'first_landmark', 'collector_5', 'collector_10', 'collector_20', 'landmark_5', 'landmark_10', 'myth_master'].includes(a.id) },
    { key: 'tower', name: '塔楼', icon: '🏰', filter: (a: Achievement) => ['tower_floor1', 'tower_floor5', 'tower_top', 'east_asia_clear', 'all_clear', 'world_explorer'].includes(a.id) },
    { key: 'match3', name: '消消乐', icon: '🎮', filter: (a: Achievement) => ['match3_5', 'match3_20', 'score_10000'].includes(a.id) },
    { key: 'quiz', name: '答题', icon: '📚', filter: (a: Achievement) => ['scholar'].includes(a.id) },
  ];

  // 总体统计
  const summaryStats = [
    { label: '角色收集', value: `${collectedCharacters.length}`, icon: '👤' },
    { label: '地标收集', value: `${collectedLandmarks.length}`, icon: '🏛️' },
    { label: '消消乐次数', value: `${totalMatch3Games}`, icon: '🎮' },
    { label: '最高层数', value: `${Math.max(...Object.values(maxClearedFloor), 0)}`, icon: '🗼' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-900 via-purple-950 to-gray-900 overflow-y-auto scrollbar-right">
      {/* 头部 */}
      <div className="sticky top-0 z-20 bg-gray-900/95 backdrop-blur-lg border-b border-white/10 p-4">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={goBack} className="text-2xl text-white hover:bg-gray-700 p-2 rounded-lg transition-colors">←</button>
          <h1 className="text-2xl font-bold text-white">🏆 成就</h1>
          <span className="ml-auto text-yellow-400 font-bold text-sm">{unlockedCount} / {achievements.length}</span>
        </div>

        {/* 总进度 */}
        <div className="p-3 rounded-xl bg-gradient-to-r from-yellow-900/30 to-amber-900/30 border border-yellow-500/20 mb-3">
          <div className="h-3 bg-gray-700 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-700"
              style={{ width: `${(unlockedCount / achievements.length) * 100}%` }} />
          </div>
          <p className="text-center text-xs text-gray-400">
            完成度 {Math.round((unlockedCount / achievements.length) * 100)}%
          </p>
        </div>

        {/* 统计数据 */}
        <div className="grid grid-cols-4 gap-2">
          {summaryStats.map(s => (
            <div key={s.label} className="text-center p-2 bg-white/5 rounded-lg">
              <div className="text-lg">{s.icon}</div>
              <div className="text-white font-bold text-sm">{s.value}</div>
              <div className="text-gray-500 text-xs">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 成就分类列表 */}
      <div className="p-4 space-y-6 pb-24">
        {categories.map(cat => {
          const catAchievements = achievements.filter(cat.filter);
          if (catAchievements.length === 0) return null;
          const catUnlocked = catAchievements.filter(a => a.unlockedAt).length;

          return (
            <div key={cat.key}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">{cat.icon}</span>
                <h2 className="text-lg font-bold text-white">{cat.name}</h2>
                <span className="text-xs text-gray-400 ml-auto">{catUnlocked}/{catAchievements.length}</span>
              </div>

              <div className="space-y-2">
                {catAchievements.map((achievement, index) => {
                  const isUnlocked = !!achievement.unlockedAt;
                  const isHidden = achievement.hidden && !isUnlocked;

                  return (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-3.5 rounded-xl flex items-center gap-3 transition-all ${
                        isUnlocked
                          ? 'bg-gradient-to-r from-yellow-900/20 to-amber-900/20 border border-yellow-500/30'
                          : isHidden
                          ? 'bg-gray-800/30 border border-gray-700/30'
                          : 'bg-white/5 border border-white/5'
                      }`}
                    >
                      {/* 图标 */}
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0 ${
                        isUnlocked ? 'bg-yellow-500/20' : isHidden ? 'bg-gray-700/50' : 'bg-white/10'
                      }`}>
                        {isUnlocked ? achievement.icon : isHidden ? '❓' : '🔒'}
                      </div>

                      {/* 信息 */}
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-medium text-sm ${isUnlocked ? 'text-white' : isHidden ? 'text-gray-500' : 'text-white/60'}`}>
                          {isHidden ? '???' : achievement.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {isHidden ? '隐藏成就，满足条件后解锁' : achievement.description}
                        </p>
                      </div>

                      {/* 状态 */}
                      {isUnlocked && (
                        <div className="shrink-0 text-yellow-400">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
