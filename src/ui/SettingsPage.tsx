/**
 * 设置页面
 * 包含音效、音乐、动画、语言、存档管理等选项
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';

// 开关组件
function Toggle({ enabled, onChange, disabled }: { enabled: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      onClick={() => !disabled && onChange(!enabled)}
      className={`relative w-12 h-7 rounded-full transition-colors ${enabled ? 'bg-yellow-500' : 'bg-gray-600'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <div
        className="absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-200"
        style={{ transform: enabled ? 'translateX(22px)' : 'translateX(2px)' }}
      />
    </button>
  );
}

// 滑块组件
function Slider({ value, onChange, min = 0, max = 100, disabled }: { value: number; onChange: (v: number) => void; min?: number; max?: number; disabled?: boolean }) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className={`flex items-center gap-3 ${disabled ? 'opacity-40' : ''}`}>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e => !disabled && onChange(Number(e.target.value))}
        disabled={disabled}
        className="flex-1 h-2 rounded-full appearance-none cursor-pointer accent-yellow-500"
        style={{
          background: `linear-gradient(to right, #EAB308 ${percent}%, #4B5563 ${percent}%)`,
        }}
      />
      <span className="text-sm text-gray-400 w-8 text-right">{value}</span>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, resetAllData, goBack } = useGameStore();
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-indigo-900 to-purple-900 p-6 pb-24">
      {/* 顶部导航 */}
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={goBack}
          className="flex items-center gap-2 text-white hover:text-yellow-400 transition-colors"
        >
          <span>←</span>
          <span>返回</span>
        </button>
        <h1 className="text-2xl font-bold text-white">⚙️ 设置</h1>
      </div>

      <div className="max-w-lg mx-auto space-y-6">
        {/* ========== 音频设置 ========== */}
        <Section title="🔊 音频">
          <SettingRow label="音效" description="按钮点击、通关提示等音效">
            <Toggle enabled={settings.soundEnabled} onChange={v => updateSettings({ soundEnabled: v })} />
          </SettingRow>
          <SettingRow label="音效音量">
            <Slider value={settings.soundVolume} onChange={v => updateSettings({ soundVolume: v })} disabled={!settings.soundEnabled} />
          </SettingRow>
          <div className="border-t border-gray-700/50 my-2" />
          <SettingRow label="背景音乐" description="场景背景音乐">
            <Toggle enabled={settings.musicEnabled} onChange={v => updateSettings({ musicEnabled: v })} />
          </SettingRow>
          <SettingRow label="音乐音量">
            <Slider value={settings.musicVolume} onChange={v => updateSettings({ musicVolume: v })} disabled={!settings.musicEnabled} />
          </SettingRow>
        </Section>

        {/* ========== 显示设置 ========== */}
        <Section title="🎨 显示">
          <SettingRow label="动画效果" description="翻牌、通关等动画（关闭可提升性能）">
            <Toggle enabled={settings.showAnimations} onChange={v => updateSettings({ showAnimations: v })} />
          </SettingRow>
        </Section>

        {/* ========== 存档管理 ========== */}
        <Section title="💾 存档管理">
          <SettingRow label="自动保存" description="游戏进度自动保存到浏览器">
            <Toggle enabled={settings.autoSave} onChange={v => updateSettings({ autoSave: v })} />
          </SettingRow>
          <div className="border-t border-gray-700/50 my-2" />
          <SettingRow label="重置所有数据" description="清除所有进度和收集记录">
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-4 py-1.5 bg-red-600/80 hover:bg-red-500 text-white text-sm rounded-lg transition-colors"
            >
              重置
            </button>
          </SettingRow>
        </Section>

        {/* ========== 关于 ========== */}
        <Section title="📖 关于">
          <div className="text-center py-4">
            <div className="text-3xl mb-2">🌍</div>
            <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-500">
              神话回响
            </h2>
            <p className="text-gray-400 text-sm mt-1">Mythic Echo v1.0.0</p>
            <p className="text-gray-500 text-xs mt-3">
              在七大洲的神话文明中探索、收集、挑战
            </p>
          </div>
        </Section>

        {/* ========== 统计 ========== */}
        <Section title="📊 游戏统计">
          <GameStats />
        </Section>
      </div>

      {/* 重置确认弹窗 */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-800 rounded-2xl p-6 max-w-sm w-full border border-gray-600"
          >
            <h3 className="text-lg font-bold text-red-400 mb-2">⚠️ 确认重置</h3>
            <p className="text-gray-300 text-sm mb-4">
              此操作将清除所有游戏进度、收集记录和成就，且无法恢复。确定要继续吗？
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => resetAllData()}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition-colors"
              >
                确认重置
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// 分区卡片
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-5 border border-gray-700/50">
      <h3 className="text-white font-bold mb-4">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// 设置行
function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="text-white text-sm">{label}</div>
        {description && <div className="text-gray-500 text-xs mt-0.5">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

// 游戏统计
function GameStats() {
  const { collectedCharacters, collectedLandmarks, totalMatch3Games, totalCorrect, totalAnswered, maxClearedFloor } = useGameStore();
  
  const totalFloors = Object.values(maxClearedFloor).reduce((sum, v) => sum + v, 0);
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  
  const stats = [
    { label: '已收集角色', value: collectedCharacters.length, icon: '👤' },
    { label: '已收集地标', value: collectedLandmarks.length, icon: '🏛️' },
    { label: '通关总层数', value: totalFloors, icon: '🏰' },
    { label: '游戏次数', value: totalMatch3Games, icon: '🎮' },
    { label: '答题正确率', value: `${accuracy}%`, icon: '📝' },
  ];
  
  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map(s => (
        <div key={s.label} className="bg-gray-700/50 rounded-xl p-3 text-center">
          <div className="text-lg mb-1">{s.icon}</div>
          <div className="text-yellow-400 font-bold text-lg">{s.value}</div>
          <div className="text-gray-400 text-xs">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
