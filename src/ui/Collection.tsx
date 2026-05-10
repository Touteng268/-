/**
 * 图鉴页面 - 重构后使用Action层
 */

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useGameEvents } from '@/hooks/useGameEvents';
import { closeCollection } from '@/actions/collection';
import { showStoryCard } from '@/actions/collect';
import countriesData from '@/data/countries.json';
import charactersData from '@/data/characters.json';
import landmarksData from '@/data/landmarks.json';

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const CIVILIZATION_GROUPS = {
  'east-asia': { name: '东亚', icon: '🌏' },
  'south-asia': { name: '南亚', icon: '🕉️' },
  'middle-east': { name: '中东', icon: '🏛️' },
  'europe': { name: '欧洲', icon: '🏺' },
  'africa': { name: '非洲', icon: '🌍' },
  'north-america': { name: '北美', icon: '🦅' },
  'south-america': { name: '南美', icon: '🌴' },
};

type TabType = 'all' | 'characters' | 'landmarks';

export function Collection() {
  const { execute } = useGameEvents();
  
  const collectedCharacters = useGameStore((s) => s.collectedCharacters);
  const collectedLandmarks = useGameStore((s) => s.collectedLandmarks);
  
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  
  const stats = useMemo(() => ({
    characters: collectedCharacters.length,
    landmarks: collectedLandmarks.length,
    total: collectedCharacters.length + collectedLandmarks.length,
    totalChars: 35,
    totalLandmarks: 23,
  }), [collectedCharacters, collectedLandmarks]);
  
  const displayedItems = useMemo(() => {
    let items: any[] = [];
    
    if (activeTab === 'all' || activeTab === 'characters') {
      items = [...items, ...(charactersData as any[]).map(c => ({ ...c, type: 'character' }))];
    }
    if (activeTab === 'all' || activeTab === 'landmarks') {
      items = [...items, ...(landmarksData as any[]).map(l => ({ ...l, type: 'landmark' }))];
    }
    
    if (selectedGroup) {
      items = items.filter(item => {
        const country = (countriesData as any[]).find(c =>
          c.id === item.countryId ||
          c.characterIds?.includes(item.id) ||
          c.landmarkIds?.includes(item.id)
        );
        return country?.continent === selectedGroup;
      });
    }
    
    return items;
  }, [activeTab, selectedGroup]);
  
  const handleGoBack = () => {
    execute((state) => closeCollection(state));
  };
  
  const handleItemClick = (item: any) => {
    execute((state) => showStoryCard(item.type, item.id, state));
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 bg-mythic-dark overflow-y-auto"
    >
      <div className="sticky top-0 z-10 p-4 bg-mythic-dark/95 backdrop-blur-lg border-b border-white/10">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={handleGoBack} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
            <BackIcon />
          </button>
          <h1 className="text-xl font-bold text-white">图鉴</h1>
        </div>
        
        <div className="p-4 rounded-2xl bg-gradient-to-r from-mythic-gold/20 to-yellow-600/20 border border-mythic-gold/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-white/60">收集进度</span>
            <span className="text-mythic-gold font-bold">{stats.total} / {stats.totalChars + stats.totalLandmarks}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${(stats.total / (stats.totalChars + stats.totalLandmarks)) * 100}%` }} />
          </div>
          <div className="flex justify-between mt-2 text-xs text-white/50">
            <span>👤 {stats.characters}/{stats.totalChars}</span>
            <span>🏛️ {stats.landmarks}/{stats.totalLandmarks}</span>
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          {[{ id: 'all', label: '全部' }, { id: 'characters', label: '人物' }, { id: 'landmarks', label: '建筑' }].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id ? 'bg-mythic-gold text-mythic-dark' : 'bg-white/10 text-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="p-4 flex gap-2 overflow-x-auto">
        <button
          onClick={() => setSelectedGroup(null)}
          className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
            selectedGroup === null ? 'bg-mythic-gold text-mythic-dark' : 'bg-white/10 text-white/60'
          }`}
        >
          全部地区
        </button>
        {Object.entries(CIVILIZATION_GROUPS).map(([key, group]) => (
          <button
            key={key}
            onClick={() => setSelectedGroup(key)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
              selectedGroup === key ? 'bg-mythic-gold text-mythic-dark' : 'bg-white/10 text-white/60'
            }`}
          >
            {group.icon} {group.name}
          </button>
        ))}
      </div>
      
      <div className="p-4 grid grid-cols-3 gap-3">
        {displayedItems.map((item, index) => {
          const isCollected = item.type === 'character'
            ? collectedCharacters.includes(item.id)
            : collectedLandmarks.includes(item.id);
          
          const country = (countriesData as any[]).find(c =>
            c.id === item.countryId ||
            c.characterIds?.includes(item.id) ||
            c.landmarkIds?.includes(item.id)
          );
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              onClick={() => handleItemClick(item)}
              className={`aspect-square rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer transition-all ${
                isCollected ? 'bg-white/10' : 'bg-white/5 opacity-50'
              }`}
              style={{
                borderColor: isCollected ? country?.color || '#666' : 'transparent',
                borderWidth: isCollected ? 1 : 0,
              }}
            >
              <span className={`text-4xl ${!isCollected && 'grayscale opacity-30'}`}>{item.icon}</span>
              <span className={`mt-2 text-xs text-center truncate w-full ${isCollected ? 'text-white' : 'text-white/40'}`}>{item.name}</span>
              {!isCollected && <span className="text-white/30 text-lg mt-1">?</span>}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default Collection;
