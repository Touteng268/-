/**
 * 音频控制器
 */

class AudioController {
  private context: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private currentBgm: AudioBufferSourceNode | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.7;

  constructor() {
    // 延迟初始化（需要用户交互）
    this.initOnFirstInteraction();
  }

  private initOnFirstInteraction() {
    const init = () => {
      if (this.context) return;
      
      try {
        this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.bgmGain = this.context.createGain();
        this.sfxGain = this.context.createGain();
        this.bgmGain.connect(this.context.destination);
        this.sfxGain.connect(this.context.destination);
        this.setVolume(this.volume);
      } catch (e) {
        console.warn('Web Audio API not supported');
      }

      document.removeEventListener('click', init);
      document.removeEventListener('touchstart', init);
    };

    document.addEventListener('click', init, { once: true });
    document.addEventListener('touchstart', init, { once: true });
  }

  /**
   * 播放音效
   */
  playSfx(sfxId: string) {
    if (!this.context || this.isMuted) return;

    // 生成简单的音效
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    
    oscillator.connect(gain);
    gain.connect(this.sfxGain!);

    switch (sfxId) {
      case 'collect':
        oscillator.frequency.value = 880;
        oscillator.type = 'sine';
        gain.gain.setValueAtTime(0.3, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.3);
        break;

      case 'click':
        oscillator.frequency.value = 440;
        oscillator.type = 'sine';
        gain.gain.setValueAtTime(0.2, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.1);
        break;

      case 'success':
        oscillator.frequency.value = 523;
        oscillator.type = 'sine';
        gain.gain.setValueAtTime(0.3, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.5);
        oscillator.start(this.context.currentTime);
        
        // 第二音
        const osc2 = this.context.createOscillator();
        const gain2 = this.context.createGain();
        osc2.connect(gain2);
        gain2.connect(this.sfxGain!);
        osc2.frequency.value = 659;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.3, this.context.currentTime + 0.15);
        gain2.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.5);
        osc2.start(this.context.currentTime + 0.15);
        osc2.stop(this.context.currentTime + 0.5);
        break;

      case 'error':
        oscillator.frequency.value = 200;
        oscillator.type = 'sawtooth';
        gain.gain.setValueAtTime(0.2, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.3);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.3);
        break;
    }
  }

  /**
   * 播放背景音乐
   */
  playBgm(_bgmId: string) {
    if (!this.context || this.isMuted) return;
    
    // 停止当前BGM
    this.stopBgm();

    // 生成简单的背景音（实际项目应加载音频文件）
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    
    oscillator.connect(gain);
    gain.connect(this.bgmGain!);
    
    // 简单的氛围音
    oscillator.frequency.value = 110;
    oscillator.type = 'sine';
    gain.gain.value = 0.05;
    
    oscillator.start();
    this.currentBgm = oscillator as any;
  }

  /**
   * 停止背景音乐
   */
  stopBgm() {
    if (this.currentBgm) {
      this.currentBgm.stop();
      this.currentBgm = null;
    }
  }

  /**
   * 设置音量
   */
  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.bgmGain) {
      this.bgmGain.gain.value = this.volume * 0.5;
    }
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.volume;
    }
  }

  /**
   * 静音切换
   */
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.bgmGain) {
      this.bgmGain.gain.value = this.isMuted ? 0 : this.volume * 0.5;
    }
    if (this.sfxGain) {
      this.sfxGain.gain.value = this.isMuted ? 0 : this.volume;
    }
    return this.isMuted;
  }

  /**
   * 获取静音状态
   */
  getIsMuted(): boolean {
    return this.isMuted;
  }
}

export const audioController = new AudioController();
