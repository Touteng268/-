/**
 * UI控制器
 * 封装UI操作细节
 */

class UIController {
  private toastTimeout: number | null = null;

  /**
   * 显示故事卡片
   */
  showStoryCard() {
    // 故事卡片的显示由React组件通过状态控制
    // 这里可以添加额外的动画或效果
  }

  /**
   * 关闭故事卡片
   */
  hideStoryCard() {
    // 同上
  }

  /**
   * 显示Toast提示
   */
  showToast(message: string, duration: number = 2000) {
    // 创建Toast元素
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-mythic-earth/90 backdrop-blur-md border border-mythic-gold/30 text-white z-50 animate-pulse';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 24px;
      border-radius: 9999px;
      background: rgba(45, 45, 68, 0.95);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(212, 175, 55, 0.3);
      color: white;
      z-index: 9999;
      font-size: 14px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      animation: toastIn 0.3s ease-out;
    `;

    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
      @keyframes toastIn {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(toast);

    // 清除之前的定时器
    if (this.toastTimeout !== null) {
      clearTimeout(this.toastTimeout);
    }

    // 自动移除
    this.toastTimeout = window.setTimeout(() => {
      toast.style.animation = 'toastIn 0.3s ease-out reverse';
      setTimeout(() => {
        toast.remove();
        style.remove();
      }, 300);
    }, duration);
  }

  /**
   * 播放收集粒子效果
   */
  playCollectParticle(fromElement: HTMLElement, toElement: HTMLElement) {
    const fromRect = fromElement.getBoundingClientRect();
    const toRect = toElement.getBoundingClientRect();

    const particle = document.createElement('div');
    particle.innerHTML = '✨';
    particle.style.cssText = `
      position: fixed;
      left: ${fromRect.left + fromRect.width / 2}px;
      top: ${fromRect.top + fromRect.height / 2}px;
      font-size: 24px;
      z-index: 9999;
      pointer-events: none;
      transition: all 0.6s ease-in-out;
    `;
    document.body.appendChild(particle);

    // 触发动画
    requestAnimationFrame(() => {
      particle.style.left = `${toRect.left + toRect.width / 2}px`;
      particle.style.top = `${toRect.top + toRect.height / 2}px`;
      particle.style.transform = 'scale(0)';
      particle.style.opacity = '0';
    });

    // 清理
    setTimeout(() => {
      particle.remove();
    }, 700);
  }

  /**
   * 播放音效
   */
  playSfx(sfxId: string) {
    // 音效播放由AudioController处理
    // 这里只是占位
    console.log(`[SFX] Playing: ${sfxId}`);
  }

  /**
   * 打开成就解锁动画
   */
  showAchievementUnlock(name: string) {
    // 创建成就解锁弹窗
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 0, 0, 0.7);
      z-index: 10000;
      animation: fadeIn 0.3s ease-out;
    `;
    modal.innerHTML = `
      <div style="
        text-align: center;
        animation: bounceIn 0.5s ease-out;
      ">
        <div style="font-size: 64px; margin-bottom: 16px;">🏆</div>
        <div style="
          padding: 16px 32px;
          border-radius: 16px;
          background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(255, 215, 0, 0.2));
          border: 2px solid rgba(212, 175, 55, 0.5);
        ">
          <div style="color: #D4AF37; font-size: 14px; margin-bottom: 8px;">成就解锁</div>
          <div style="color: white; font-size: 20px; font-weight: bold;">${name}</div>
        </div>
      </div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes bounceIn {
        0% { transform: scale(0.5); opacity: 0; }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(modal);

    // 点击关闭
    modal.addEventListener('click', () => {
      modal.style.animation = 'fadeIn 0.3s ease-out reverse';
      setTimeout(() => {
        modal.remove();
        style.remove();
      }, 300);
    });

    // 自动关闭
    setTimeout(() => {
      if (modal.parentNode) {
        modal.style.animation = 'fadeIn 0.3s ease-out reverse';
        setTimeout(() => {
          modal.remove();
          style.remove();
        }, 300);
      }
    }, 3000);
  }

  /**
   * 滚动到页面顶部
   */
  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export const uiController = new UIController();
