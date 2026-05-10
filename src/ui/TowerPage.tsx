/**
 * 爬塔主界面
 * 包含七大洲选择和游戏入口
 * 不同地区使用不同小游戏：
 *   东亚 - 消消乐 | 南亚 - 记忆翻牌 | 中东 - 神话问答
 *   欧洲 - 神庙拼图 | 非洲 - 打妖怪 | 南美 - 符文连线 | 北美 - 文字解密
 */

import { useGameStore, CONTINENTS, REGION_COUNTRIES, ContinentId } from '@/store/gameStore';
import Match3Game from './Match3Game';
import MemoryMatch from './games/MemoryMatch';
import MythQuiz from './games/MythQuiz';
import TemplePuzzle from './games/TemplePuzzle';
import WhackMonster from './games/WhackMonster';
import RuneConnect from './games/RuneConnect';
import WordScramble from './games/WordScramble';
import countriesData from '@/data/countries.json';

// 地区游戏类型标签
const GAME_LABELS: Record<ContinentId, { name: string; icon: string }> = {
  'east-asia': { name: '消消乐', icon: '🎮' },
  'south-asia': { name: '记忆翻牌', icon: '🃏' },
  'middle-east': { name: '神话问答', icon: '❓' },
  'europe': { name: '神庙拼图', icon: '🧩' },
  'africa': { name: '打妖怪', icon: '👹' },
  'south-america': { name: '符文连线', icon: '🔗' },
  'north-america': { name: '文字解密', icon: '🔤' },
};

// 根据地区渲染对应游戏
const renderGame = (continentId: ContinentId) => {
  switch (continentId) {
    case 'south-asia': return <MemoryMatch />;
    case 'middle-east': return <MythQuiz />;
    case 'europe': return <TemplePuzzle />;
    case 'africa': return <WhackMonster />;
    case 'south-america': return <RuneConnect />;
    case 'north-america': return <WordScramble />;
    default: return <Match3Game />;
  }
};

export default function TowerPage() {
  const { 
    selectedContinent, 
    continentProgress,
    maxClearedFloor,
    currentTower,
    selectContinent,
    startTowerGame,
    resetTower,
    collectedCharacters,
    collectedLandmarks,
  } = useGameStore();

  // 根据选择的地区获取对应的国家列表
  const getCountriesForContinent = (continentId: string) => {
    return countriesData.filter(c => REGION_COUNTRIES[continentId as keyof typeof REGION_COUNTRIES]?.includes(c.id));
  };

  // 渲染五大洲选择界面
  const renderContinentSelect = () => (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-gray-900 p-6 overflow-y-auto scrollbar-right">
      {/* 标题 */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 mb-2">
          神话回响
        </h1>
        <p className="text-gray-400">选择感兴趣的地区，开始你的探索之旅</p>
      </div>

      {/* 五大洲卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
        {CONTINENTS.map((continent) => {
          const countries = getCountriesForContinent(continent.id);
          // 该地区所有人物+建筑总数
          const totalItems = countries.reduce((sum, c) => sum + (c.characterIds?.length || 0) + (c.landmarkIds?.length || 0), 0);
          // 已收集的人物+建筑数
          const collectedItems = countries.reduce((sum, c) => {
            const collectedChars = (c.characterIds || []).filter((id: string) => collectedCharacters.includes(id)).length;
            const collectedLmks = (c.landmarkIds || []).filter((id: string) => collectedLandmarks.includes(id)).length;
            return sum + collectedChars + collectedLmks;
          }, 0);
          const progressPercent = totalItems > 0 ? Math.min((collectedItems / totalItems) * 100, 100) : 0;
          const cleared = maxClearedFloor[continent.id] || 0;

          return (
            <button
              key={continent.id}
              onClick={() => selectContinent(continent.id)}
              className="relative p-6 rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700 hover:border-gray-500 transition-all hover:scale-105 group"
            >
              {/* 背景装饰 */}
              <div 
                className="absolute inset-0 rounded-2xl opacity-20 group-hover:opacity-30 transition-opacity"
                style={{ backgroundColor: continent.color }}
              />
              
              {/* 图标 */}
              <div className="text-5xl mb-3">{continent.icon}</div>
              
              {/* 名称 */}
              <h2 className="text-2xl font-bold text-white mb-2">{continent.name}</h2>
              
              {/* 通关层数 */}
              <div className="text-yellow-400 text-sm mb-2">
                🏰 通关 {cleared}/10 层
              </div>
              
              {/* 游戏类型 */}
              <div className="text-xs text-gray-500 mb-2">
                {GAME_LABELS[continent.id].icon} 玩法: {GAME_LABELS[continent.id].name}
              </div>
              
              {/* 进度条 */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>探索进度</span>
                  <span>👤🏛️ {collectedItems}/{totalItems}</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${progressPercent}%`,
                      backgroundColor: continent.color 
                    }}
                  />
                </div>
              </div>
              
              {/* 国家数量 */}
              <p className="text-sm text-gray-400">
                包含 {countries.length} 个国家/地区
              </p>
              
              {/* 已收集标记 */}
              {collectedItems > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">
                    ✓ 已收集 {collectedItems} 项
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

    </div>
  );

  // 渲染塔楼界面
  const renderTowerView = () => {
    const countries = selectedContinent ? getCountriesForContinent(selectedContinent) : [];
    const continent = CONTINENTS.find(c => c.id === selectedContinent);
    const cleared = selectedContinent ? (maxClearedFloor[selectedContinent] || 0) : 0;

    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-indigo-900 to-purple-900 p-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => selectContinent(null)}
            className="flex items-center gap-2 text-white hover:text-yellow-400 transition-colors"
          >
            <span>←</span>
            <span>返回大洲</span>
          </button>
          
          <div className="text-center">
            <h2 className="text-2xl font-bold" style={{ color: continent?.color }}>
              {continent?.icon} {continent?.name}
            </h2>
          </div>
          
          <div className="text-white text-sm">
            已点亮: {continentProgress[selectedContinent!]?.length || 0}
          </div>
        </div>

        {/* 塔楼视觉 */}
        {!currentTower.isPlaying ? (
          <div className="flex flex-col items-center">
            {/* 塔楼 */}
            <div className="relative mb-8">
              {/* 塔顶 */}
              <div className="text-6xl mb-2 animate-bounce">🏰</div>
              
              {/* 塔身 */}
              <div className="w-64 bg-gradient-to-b from-amber-700 to-amber-900 rounded-t-lg p-4 pt-8">
                <div className="text-center text-yellow-400 font-bold text-lg mb-2">
                  通关 {cleared} 层
                </div>
                
                {/* 楼层进度 */}
                <div className="flex flex-wrap justify-center gap-1 mb-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div 
                      key={i}
                      className={`w-6 h-6 rounded ${
                        i < cleared 
                          ? 'bg-yellow-500' 
                          : i === cleared 
                            ? 'bg-yellow-300 animate-pulse' 
                            : 'bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
                
                {/* 目标 */}
                <div className="text-sm text-gray-300 text-center mb-2">
                  {cleared >= 10 ? '🎉 已全部通关！' : `第 ${cleared + 1} 层`}
                </div>
                <div className="text-xs text-gray-400 text-center mb-4">
                  {continent && GAME_LABELS[continent.id].icon} {continent && GAME_LABELS[continent.id].name}
                </div>
                
                {/* 开始按钮 */}
                <button
                  onClick={startTowerGame}
                  className="w-full py-3 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-lg font-bold text-gray-900 hover:from-yellow-400 hover:to-amber-400 transition-all"
                >
                  {cleared >= 10 ? '重新挑战' : cleared === 0 ? '开始挑战' : '继续挑战'}
                </button>
              </div>
              
              {/* 塔基装饰 */}
              <div className="w-72 h-4 bg-amber-800 rounded-b-lg mx-auto" />
            </div>

            {/* 相关国家 */}
            <div className="w-full max-w-md">
              <h3 className="text-white font-bold mb-3">探索的国家</h3>
              <div className="space-y-2">
                {countries.map((country) => (
                  <div 
                    key={country.id}
                    className="p-3 bg-gray-800/50 rounded-lg flex items-center gap-3"
                  >
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: country.color }}
                    />
                    <span className="text-white">{country.name}</span>
                    <span className="text-gray-400 text-sm ml-auto">
                      {country.storyCount} 人物 · {country.landmarkCount} 建筑
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          // 游戏界面（根据地区选择不同游戏）
          <div className="flex flex-col items-center overflow-y-auto max-h-[calc(100vh-6rem)] scrollbar-right">
            {selectedContinent && renderGame(selectedContinent)}
            
            {/* 退出按钮 */}
            <button
              onClick={resetTower}
              className="mt-6 px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              退出挑战
            </button>
          </div>
        )}
      </div>
    );
  };

  return selectedContinent ? renderTowerView() : renderContinentSelect();
}
