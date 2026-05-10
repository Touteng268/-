/**
 * 图鉴页面 - 支持角色+地标，按大洲分类
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, CONTINENTS, REGION_COUNTRIES, ContinentId } from '@/store/gameStore';
import charactersData from '@/data/characters.json';
import countriesData from '@/data/countries.json';
import landmarksData from '@/data/landmarks.json';

type TabType = 'all' | 'characters' | 'landmarks';

export default function CharacterGallery() {
  const {
    collectedCharacters,
    collectedLandmarks,
    goBack,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedContinent, setSelectedContinent] = useState<ContinentId | 'all'>('all');
  const [readingItem, setReadingItem] = useState<any>(null);

  // 获取所有角色和地标
  const allCharacters = charactersData as any[];
  const allLandmarks = landmarksData as any[];
  const allCountries = countriesData as any[];

  const getCountry = (item: any) => allCountries.find((c: any) => c.id === item.countryId);

  // 筛选后的项目列表
  const displayedItems = useMemo(() => {
    let items: any[] = [];

    // 按大洲筛选
    const filteredCountryIds = selectedContinent === 'all'
      ? null
      : REGION_COUNTRIES[selectedContinent] || [];

    if (activeTab === 'all' || activeTab === 'characters') {
      const chars = allCharacters
        .filter(c => !filteredCountryIds || filteredCountryIds.includes(c.countryId))
        .map(c => ({ ...c, itemType: 'character' }));
      items = [...items, ...chars];
    }
    if (activeTab === 'all' || activeTab === 'landmarks') {
      const lmks = allLandmarks
        .filter(l => !filteredCountryIds || filteredCountryIds.includes(l.countryId))
        .map(l => ({ ...l, itemType: 'landmark' }));
      items = [...items, ...lmks];
    }

    return items;
  }, [activeTab, selectedContinent, allCharacters, allLandmarks]);

  // 统计
  const stats = useMemo(() => {
    const charCount = collectedCharacters.length;
    const lmkCount = collectedLandmarks.length;
    return { charCount, lmkCount, total: charCount + lmkCount, totalChars: allCharacters.length, totalLandmarks: allLandmarks.length };
  }, [collectedCharacters, collectedLandmarks, allCharacters.length, allLandmarks.length]);

  const isCollected = (item: any) =>
    item.itemType === 'character'
      ? collectedCharacters.includes(item.id)
      : collectedLandmarks.includes(item.id);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-gray-900 via-indigo-950 to-gray-900 overflow-y-auto scrollbar-right">
      {/* 头部 */}
      <div className="sticky top-0 z-20 bg-gray-900/95 backdrop-blur-lg border-b border-white/10 p-4">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={goBack} className="text-2xl text-white hover:bg-gray-700 p-2 rounded-lg transition-colors">←</button>
          <h1 className="text-2xl font-bold text-white">📚 图鉴</h1>
          <span className="ml-auto text-yellow-400 font-bold text-sm">{stats.total} / {stats.totalChars + stats.totalLandmarks}</span>
        </div>

        {/* 进度条 */}
        <div className="mb-3 p-3 rounded-xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/20">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>👤 角色 {stats.charCount}/{stats.totalChars}</span>
            <span>🏛️ 地标 {stats.lmkCount}/{stats.totalLandmarks}</span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden flex">
            <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${(stats.charCount / (stats.totalChars + stats.totalLandmarks)) * 100}%` }} />
            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${(stats.lmkCount / (stats.totalChars + stats.totalLandmarks)) * 100}%` }} />
          </div>
        </div>

        {/* Tab切换 */}
        <div className="flex gap-2 mb-3">
          {([['all', '全部'], ['characters', '👤 角色'], ['landmarks', '🏛️ 地标']] as [TabType, string][]).map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === id ? 'bg-yellow-500 text-gray-900' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}
            >{label}</button>
          ))}
        </div>

        {/* 大洲筛选 */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button onClick={() => setSelectedContinent('all')}
            className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${selectedContinent === 'all' ? 'bg-yellow-500 text-gray-900' : 'bg-white/10 text-white/60'}`}
          >🌍 全部</button>
          {CONTINENTS.map(c => (
            <button key={c.id} onClick={() => setSelectedContinent(c.id)}
              className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${selectedContinent === c.id ? 'bg-yellow-500 text-gray-900' : 'bg-white/10 text-white/60'}`}
            >{c.icon} {c.name}</button>
          ))}
        </div>
      </div>

      {/* 卡片网格 */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pb-24">
        {displayedItems.map((item, index) => {
          const collected = isCollected(item);
          const country = getCountry(item);
          const isChar = item.itemType === 'character';

          return (
            <motion.button
              key={`${item.itemType}-${item.id}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(index * 0.02, 0.5) }}
              onClick={() => collected ? setReadingItem(item) : null}
              className={`
                relative rounded-xl overflow-hidden transition-all duration-300 text-left
                ${collected
                  ? isChar
                    ? 'bg-gradient-to-br from-amber-900/40 to-orange-900/40 border border-amber-500/40 hover:scale-105 cursor-pointer'
                    : 'bg-gradient-to-br from-blue-900/40 to-cyan-900/40 border border-blue-500/40 hover:scale-105 cursor-pointer'
                  : 'bg-gray-800/40 border border-gray-700/50 opacity-50 cursor-default'
                }
              `}
            >
              {/* 图标区 */}
              <div className="aspect-square flex items-center justify-center bg-gradient-to-br from-gray-700/50 to-gray-800/50">
                {collected ? (
                  <span className="text-5xl">{item.symbol}</span>
                ) : (
                  <span className="text-4xl opacity-20">❓</span>
                )}
              </div>

              {/* 信息区 */}
              <div className="p-2.5">
                <h3 className="font-bold text-white text-sm truncate">
                  {collected ? item.name : '???'}
                </h3>
                {collected ? (
                  <>
                    <p className={`text-xs mt-0.5 ${isChar ? 'text-amber-400' : 'text-blue-400'}`}>
                      {isChar ? (item.role || '神话人物') : '著名建筑'}
                    </p>
                    <p className="text-gray-500 text-xs mt-0.5">{country?.name || ''}</p>
                  </>
                ) : (
                  <p className="text-gray-600 text-xs mt-0.5">未解锁</p>
                )}
              </div>

              {/* 已解锁标识 */}
              {collected && (
                <div className={`absolute top-1.5 right-1.5 text-xs px-1.5 py-0.5 rounded-full font-bold ${isChar ? 'bg-amber-500 text-black' : 'bg-blue-500 text-white'}`}>✓</div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* 故事阅读弹窗 */}
      <AnimatePresence>
        {readingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setReadingItem(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: -30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl max-w-lg w-full border shadow-2xl overflow-hidden"
              style={{ borderColor: readingItem.itemType === 'character' ? 'rgba(245,158,11,0.4)' : 'rgba(59,130,246,0.4)' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 头部 */}
              <div className={`relative p-5 pb-3 ${readingItem.itemType === 'character' ? 'bg-gradient-to-br from-amber-900/30 to-transparent' : 'bg-gradient-to-br from-blue-900/30 to-transparent'}`}>
                <button onClick={() => setReadingItem(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/30 flex items-center justify-center text-white/70 hover:text-white">✕</button>

                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 ${
                    readingItem.itemType === 'character'
                      ? 'bg-gradient-to-br from-amber-700/50 to-orange-700/50 border-amber-400'
                      : 'bg-gradient-to-br from-blue-700/50 to-cyan-700/50 border-blue-400'
                  }`}>
                    <span className="text-3xl">{readingItem.symbol}</span>
                  </div>
                  <div className="text-left">
                    <h2 className="text-xl font-bold text-white">{readingItem.name}</h2>
                    <p className={`text-sm ${readingItem.itemType === 'character' ? 'text-amber-400' : 'text-blue-400'}`}>
                      {readingItem.itemType === 'character' ? (readingItem.role || '神话人物') : '著名建筑'}
                    </p>
                    <p className="text-gray-400 text-xs">{getCountry(readingItem)?.name} · {getCountry(readingItem)?.theme}</p>
                  </div>
                </div>

                {/* 标签 */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(readingItem.tags || []).map((tag: string, i: number) => (
                    <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${
                      readingItem.itemType === 'character' ? 'bg-purple-600/40 text-purple-200' : 'bg-cyan-600/40 text-cyan-200'
                    }`}>{tag}</span>
                  ))}
                </div>
              </div>

              {/* 简介 */}
              {readingItem.description && (
                <div className="px-5 py-2 border-b border-white/5">
                  <p className={`text-sm font-medium ${readingItem.itemType === 'character' ? 'text-amber-300' : 'text-blue-300'} mb-1`}>📝 简介</p>
                  <p className="text-gray-300 text-sm leading-relaxed">{readingItem.description}</p>
                </div>
              )}

              {/* 故事内容 */}
              <div className="p-5 pt-3 overflow-y-auto" style={{ maxHeight: '40vh' }}>
                <p className={`text-sm font-medium ${readingItem.itemType === 'character' ? 'text-amber-300' : 'text-blue-300'} mb-2`}>📜 传说</p>
                <div className="text-white/85 leading-relaxed whitespace-pre-wrap text-sm">
                  {readingItem.story?.replace('【待撰写】\n\n', '') || '故事待撰写...'}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
