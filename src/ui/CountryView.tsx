/**
 * 国家详情视图 - 重构后使用Action层
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useGameEvents } from '@/hooks/useGameEvents';
import { showStoryCard } from '@/actions/collect';
import { returnToEarth } from '@/actions/explore';
import countriesData from '@/data/countries.json';
import charactersData from '@/data/characters.json';
import landmarksData from '@/data/landmarks.json';

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

function CharacterCard({ character, countryColor }: { character: any; countryColor: string }) {
  const { execute } = useGameEvents();
  const collectedCharacters = useGameStore((s) => s.collectedCharacters);
  
  const collected = collectedCharacters.includes(character.id);
  
  const handleClick = () => {
    execute((state) => showStoryCard('character', character.id, state));
  };
  
  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className="relative w-32 flex-shrink-0 rounded-2xl overflow-hidden snap-center"
      style={{
        backgroundColor: collected ? countryColor : '#2d2d44',
        boxShadow: collected ? `0 4px 20px ${countryColor}40` : 'none',
      }}
    >
      <div className="h-36 flex items-center justify-center bg-black/20">
        <span className="text-6xl opacity-80">{character.icon}</span>
        {collected && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-mythic-gold flex items-center justify-center">
            <svg className="w-4 h-4 text-mythic-dark" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      <div className="p-3 text-left">
        <h3 className="font-bold text-white truncate">{character.name}</h3>
        <p className="text-xs text-white/60 truncate">{character.tags?.join(' · ')}</p>
      </div>
    </motion.button>
  );
}

function LandmarkCard({ landmark, countryColor }: { landmark: any; countryColor: string }) {
  const { execute } = useGameEvents();
  const collectedLandmarks = useGameStore((s) => s.collectedLandmarks);
  
  const collected = collectedLandmarks.includes(landmark.id);
  
  const handleClick = () => {
    execute((state) => showStoryCard('landmark', landmark.id, state));
  };
  
  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className="relative w-32 flex-shrink-0 rounded-2xl overflow-hidden snap-center"
      style={{
        backgroundColor: collected ? countryColor : '#2d2d44',
        boxShadow: collected ? `0 4px 20px ${countryColor}40` : 'none',
      }}
    >
      <div className="h-36 flex items-center justify-center bg-black/20">
        <span className="text-6xl opacity-80">{landmark.icon}</span>
        {collected && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-mythic-gold flex items-center justify-center">
            <svg className="w-4 h-4 text-mythic-dark" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      <div className="p-3 text-left">
        <h3 className="font-bold text-white truncate">{landmark.name}</h3>
        <p className="text-xs text-white/60 truncate">{landmark.type}</p>
      </div>
    </motion.button>
  );
}

export function CountryView() {
  const { execute } = useGameEvents();
  
  const focusedCountryId = useGameStore((s) => s.focusedCountryId);
  const collectedCharacters = useGameStore((s) => s.collectedCharacters);
  const collectedLandmarks = useGameStore((s) => s.collectedLandmarks);
  
  const country = useMemo(() => {
    return (countriesData as any[]).find(c => c.id === focusedCountryId);
  }, [focusedCountryId]);
  
  const characters = useMemo(() => {
    if (!country) return [];
    return (charactersData as any[]).filter(c => country.characterIds?.includes(c.id));
  }, [country]);
  
  const landmarks = useMemo(() => {
    if (!country) return [];
    return (landmarksData as any[]).filter(l => country.landmarkIds?.includes(l.id));
  }, [country]);
  
  const collectedInCountry = 
    characters.filter(c => collectedCharacters.includes(c.id)).length +
    landmarks.filter(l => collectedLandmarks.includes(l.id)).length;
  const totalInCountry = characters.length + landmarks.length;
  
  const handleGoBack = () => {
    execute((state) => returnToEarth(state));
  };
  
  if (!country) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-20 bg-mythic-dark/95 backdrop-blur-lg"
    >
      {/* 顶部栏 */}
      <div className="sticky top-0 z-10 p-4 flex items-center gap-4 bg-gradient-to-b from-mythic-dark to-transparent">
        <button
          onClick={handleGoBack}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
        >
          <BackIcon />
        </button>
        <div className="flex-1">
          <h2 className="text-xl font-bold" style={{ color: country.color }}>{country.name}</h2>
          <p className="text-sm text-white/60">{country.nameEn}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-white/60">
            已收集 <span className="text-mythic-gold font-bold">{collectedInCountry}</span> / {totalInCountry}
          </p>
        </div>
      </div>
      
      {/* 内容 */}
      <div className="p-4 space-y-8 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 80px)' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-white/5 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: country.color }} />
            <span className="text-sm text-white/60">{country.theme}</span>
          </div>
          <p className="text-white/80 leading-relaxed">{country.description}</p>
        </motion.div>
        
        {characters.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>👤</span> 神话人物
              <span className="text-sm font-normal text-white/50 ml-2">
                ({characters.filter(c => collectedCharacters.includes(c.id)).length}/{characters.length})
              </span>
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
              {characters.map((character) => (
                <CharacterCard key={character.id} character={character} countryColor={country.color} />
              ))}
            </div>
          </motion.div>
        )}
        
        {landmarks.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>🏛️</span> 传奇建筑
              <span className="text-sm font-normal text-white/50 ml-2">
                ({landmarks.filter(l => collectedLandmarks.includes(l.id)).length}/{landmarks.length})
              </span>
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
              {landmarks.map((landmark) => (
                <LandmarkCard key={landmark.id} landmark={landmark} countryColor={country.color} />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default CountryView;
