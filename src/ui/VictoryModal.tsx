/**
 * 通关成功弹窗 - 显示解锁的角色/地标卡片，附带简介
 * 提供"继续挑战"和"退出挑战"选项
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, CONTINENTS, REGION_COUNTRIES } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';

// 解锁内容类型
type UnlockItem = {
  type: 'character' | 'landmark';
  data: any;
  country: any;
};

export default function VictoryModal() {
  const {
    showVictoryModal,
    closeVictory,
    selectedContinent,
    advanceFloor,
    resetTower,
    continentProgress,
    currentTower,
  } = useGameStore();

  const [showDetail, setShowDetail] = useState(false);

  if (!showVictoryModal) return null;

  // 获取当前地区
  const continent = CONTINENTS.find(c => c.id === selectedContinent);

  // 获取当前地区对应国家
  const countryIds = selectedContinent ? (REGION_COUNTRIES[selectedContinent] || []) : [];
  const regionCountries = (countriesData as any[]).filter((c: any) => countryIds.includes(c.id));
  const regionCharacterIds = regionCountries.flatMap((c: any) => c.characterIds || []);
  const regionCharacters = (charactersData as any[]).filter((c: any) => regionCharacterIds.includes(c.id));
  const regionLandmarkIds = regionCountries.flatMap((c: any) => c.landmarkIds || []);
  const regionLandmarks = (landmarksData as any[]).filter((l: any) => regionLandmarkIds.includes(l.id));

  // 根据当前层数获取对应角色
  const unlockedCharacter = regionCharacters[currentTower.floor - 1] || null;
  const characterCountry = unlockedCharacter
    ? (countriesData as any[]).find((c: any) => c.id === unlockedCharacter.countryId)
    : null;

  // 获取关联地标（角色有 relatedLandmark 字段）
  const relatedLandmark = unlockedCharacter?.relatedLandmark
    ? (landmarksData as any[]).find((l: any) => l.id === unlockedCharacter.relatedLandmark)
    : null;

  // 如果没有角色但有关联地标，也作为解锁内容
  const unlockItems: UnlockItem[] = [];
  if (unlockedCharacter) {
    unlockItems.push({ type: 'character', data: unlockedCharacter, country: characterCountry });
  }
  // 奇数层显示角色，偶数层如果有地标也显示
  if (relatedLandmark) {
    const landmarkCountry = (countriesData as any[]).find((c: any) => c.id === relatedLandmark.countryId);
    unlockItems.push({ type: 'landmark', data: relatedLandmark, country: landmarkCountry });
  }

  // 如果当前层没有角色，用地标代替
  if (!unlockedCharacter) {
    const fallbackLandmark = regionLandmarks[currentTower.floor - 1] || null;
    if (fallbackLandmark) {
      const lCountry = (countriesData as any[]).find((c: any) => c.id === fallbackLandmark.countryId);
      unlockItems.push({ type: 'landmark', data: fallbackLandmark, country: lCountry });
    }
  }

  const handleContinue = () => {
    closeVictory();
    setShowDetail(false);
    if (currentTower.floor < 10) {
      advanceFloor();
    } else {
      resetTower();
    }
  };

  const handleExit = () => {
    closeVictory();
    setShowDetail(false);
    resetTower();
  };

  // 当前展示的项目（默认第一个）
  const displayItem = unlockItems[0];
  const isCharacter = displayItem?.type === 'character';
  const itemData = displayItem?.data;
  const itemCountry = displayItem?.country;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <AnimatePresence mode="wait">
        {!showDetail ? (
          <motion.div
            key="card"
            initial={{ opacity: 0, scale: 0.8, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -30 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-5 max-w-sm w-full border-2 border-yellow-500/70 shadow-2xl text-center overflow-hidden relative"
          >
            {/* 顶部装饰 */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-400" />

            {/* 标题 */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-4xl mb-1">🎉</div>
              <h2 className="text-xl font-bold text-white mb-1">通关第 {currentTower.floor} 层！</h2>
              <p className="text-gray-400 text-sm">
                {continent?.icon} {continent?.name} · {itemCountry?.name || '未知'}
              </p>
            </motion.div>

            {/* 卡片区域 */}
            {itemData ? (
              <motion.div
                initial={{ scale: 0.5, opacity: 0, rotateY: -90 }}
                animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                transition={{ delay: 0.4, type: 'spring', damping: 15 }}
                className={`relative rounded-xl p-4 my-4 border ${
                  isCharacter
                    ? 'bg-gradient-to-br from-amber-900/40 to-orange-900/40 border-amber-500/50'
                    : 'bg-gradient-to-br from-blue-900/40 to-cyan-900/40 border-blue-500/50'
                }`}
              >
                {/* NEW 标签 */}
                <div className={`absolute -top-2 -right-2 text-xs px-2.5 py-1 rounded-full font-bold shadow-lg ${
                  isCharacter ? 'bg-yellow-500 text-black' : 'bg-blue-500 text-white'
                }`}>
                  NEW
                </div>

                {/* 头像/图标 */}
                <div className={`w-16 h-16 mx-auto mb-2 rounded-full flex items-center justify-center border-2 shadow-lg ${
                  isCharacter
                    ? 'bg-gradient-to-br from-amber-700/50 to-orange-700/50 border-amber-400 shadow-amber-500/20'
                    : 'bg-gradient-to-br from-blue-700/50 to-cyan-700/50 border-blue-400 shadow-blue-500/20'
                }`}>
                  <span className="text-3xl">{itemData.symbol}</span>
                </div>

                {/* 名称 */}
                <h3 className="text-xl font-bold text-white mb-0.5">{itemData.name}</h3>

                {/* 类型标签 */}
                <p className={`text-sm mb-1.5 ${isCharacter ? 'text-amber-400' : 'text-blue-400'}`}>
                  {isCharacter ? itemData.role || '神话人物' : '著名建筑'}
                </p>

                {/* 简介 */}
                <p className="text-gray-300 text-xs leading-relaxed mb-2 line-clamp-3">
                  {itemData.description || '暂无简介'}
                </p>

                {/* 标签 */}
                <div className="flex flex-wrap justify-center gap-1 mb-1">
                  {(itemData.tags || []).slice(0, 4).map((tag: string, i: number) => (
                    <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${
                      isCharacter ? 'bg-purple-600/40 text-purple-200' : 'bg-cyan-600/40 text-cyan-200'
                    }`}>
                      {tag}
                    </span>
                  ))}
                </div>

                {/* 来源 */}
                <p className="text-gray-500 text-xs mt-1">
                  来自 {itemCountry?.name || '未知'} · {itemCountry?.theme || ''}
                </p>
              </motion.div>
            ) : (
              <div className="bg-gray-700/50 rounded-xl p-6 my-4">
                <span className="text-4xl">🏰</span>
                <p className="text-gray-400 mt-2">地点已点亮</p>
              </div>
            )}

            {/* 进度 */}
            <div className="text-xs text-gray-500 mb-3">
              {continent?.name} 探索进度: {(continentProgress as any)?.[selectedContinent!]?.length || 0} / {regionCharacters.length}
            </div>

            {/* 按钮组 */}
            <div className="space-y-2">
              {itemData && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowDetail(true)}
                  className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg font-bold flex items-center justify-center gap-2 hover:from-purple-400 hover:to-indigo-400 transition-all shadow-lg"
                >
                  <span>📖</span>
                  <span>查看详情</span>
                </motion.button>
              )}

              <div className="flex gap-2">
                {currentTower.floor < 10 ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleContinue}
                    className="flex-1 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-500 text-black rounded-lg font-bold hover:from-yellow-400 hover:to-amber-400 transition-all shadow-lg"
                  >
                    🏔️ 继续挑战
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleContinue}
                    className="flex-1 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-bold hover:from-green-400 hover:to-emerald-400 transition-all shadow-lg"
                  >
                    🎊 全部通关！
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExit}
                  className="flex-1 py-2.5 bg-gray-700 text-gray-300 rounded-lg font-bold hover:bg-gray-600 transition-all"
                >
                  🚪 退出挑战
                </motion.button>
              </div>
            </div>

            {/* 底部装饰 */}
            <div className="mt-3 flex justify-center gap-2">
              <span className="text-lg animate-pulse">✨</span>
              <span className="text-lg animate-pulse" style={{ animationDelay: '0.2s' }}>✨</span>
              <span className="text-lg animate-pulse" style={{ animationDelay: '0.4s' }}>✨</span>
            </div>
          </motion.div>
        ) : (
          /* 详情/故事阅读页面 */
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl max-w-lg w-full border border-amber-500/30 shadow-2xl overflow-hidden"
          >
            {/* 头部 */}
            <div className={`relative p-5 pb-3 ${
              isCharacter
                ? 'bg-gradient-to-br from-amber-900/30 to-transparent'
                : 'bg-gradient-to-br from-blue-900/30 to-transparent'
            }`}>
              <button
                onClick={() => setShowDetail(false)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/30 flex items-center justify-center text-white/70 hover:text-white transition-colors"
              >
                ✕
              </button>

              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 ${
                  isCharacter
                    ? 'bg-gradient-to-br from-amber-700/50 to-orange-700/50 border-amber-400'
                    : 'bg-gradient-to-br from-blue-700/50 to-cyan-700/50 border-blue-400'
                }`}>
                  <span className="text-2xl">{itemData?.symbol}</span>
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-bold text-white">{itemData?.name}</h2>
                  <p className={`text-sm ${isCharacter ? 'text-amber-400' : 'text-blue-400'}`}>
                    {isCharacter ? itemData?.role : '著名建筑'}
                  </p>
                  <p className="text-gray-400 text-xs">{itemCountry?.name} · {itemCountry?.theme}</p>
                </div>
              </div>

              {/* 标签 */}
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {(itemData?.tags || []).map((tag: string, i: number) => (
                  <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${
                    isCharacter ? 'bg-purple-600/40 text-purple-200' : 'bg-cyan-600/40 text-cyan-200'
                  }`}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* 简介区 */}
            {itemData?.description && (
              <div className="px-5 py-2 border-b border-white/5">
                <p className={`text-sm font-medium ${isCharacter ? 'text-amber-300' : 'text-blue-300'} mb-1`}>
                  📝 简介
                </p>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {itemData.description}
                </p>
              </div>
            )}

            {/* 故事内容 */}
            <div className="p-5 pt-3 overflow-y-auto" style={{ maxHeight: '40vh' }}>
              <p className={`text-sm font-medium ${isCharacter ? 'text-amber-300' : 'text-blue-300'} mb-2`}>
                📜 传说
              </p>
              <div className="text-white/85 leading-relaxed whitespace-pre-wrap text-sm">
                {itemData?.story?.replace('【待撰写】\n\n', '') || '故事待撰写...'}
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="p-4 border-t border-white/10 flex gap-2">
              {currentTower.floor < 10 ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleContinue}
                  className="flex-1 py-2.5 bg-gradient-to-r from-yellow-500 to-amber-500 text-black rounded-lg font-bold hover:from-yellow-400 hover:to-amber-400 transition-all shadow-lg"
                >
                  🏔️ 继续挑战
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleContinue}
                  className="flex-1 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-bold hover:from-green-400 hover:to-emerald-400 transition-all shadow-lg"
                >
                  🎊 全部通关！
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleExit}
                className="flex-1 py-2.5 bg-gray-700 text-gray-300 rounded-lg font-bold hover:bg-gray-600 transition-all"
              >
                🚪 退出挑战
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
