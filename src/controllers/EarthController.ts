/**
 * 地球控制器
 * 封装Three.js场景操作
 */

import * as THREE from 'three';
import { latLonToVector3 } from '@/utils/geo';

class EarthController {
  private camera: THREE.PerspectiveCamera | null = null;
  private earthGroup: THREE.Group | null = null;
  private markers: Map<string, THREE.Mesh> = new Map();
  private animationId: number | null = null;
  private targetPosition: THREE.Vector3 | null = null;
  private onRotationChange: ((rotation: { x: number; y: number }) => void) | null = null;

  /**
   * 设置相机引用
   */
  setCamera(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
  }

  /**
   * 设置地球组引用
   */
  setEarthGroup(group: THREE.Group) {
    this.earthGroup = group;
  }

  /**
   * 注册标记点
   */
  registerMarker(countryId: string, marker: THREE.Mesh) {
    this.markers.set(countryId, marker);
  }

  /**
   * 移除标记点
   */
  removeMarker(countryId: string) {
    this.markers.delete(countryId);
  }

  /**
   * 飞往指定国家
   */
  flyToCountry(lat: number, lon: number, zoom: number = 4) {
    if (!this.camera) return;

    const [x, y, z] = latLonToVector3(lat, lon, zoom);
    this.targetPosition = new THREE.Vector3(x, y, z);
  }

  /**
   * 更新相机位置（每帧调用）
   */
  update(_deltaTime: number = 0.016) {
    if (!this.camera || !this.targetPosition) return;

    // 平滑移动
    this.camera.position.lerp(this.targetPosition, 0.05);
    
    // 到达目标后停止
    if (this.camera.position.distanceTo(this.targetPosition) < 0.01) {
      this.targetPosition = null;
    }

    // 记录旋转状态
    if (this.earthGroup && this.onRotationChange) {
      this.onRotationChange({
        x: this.earthGroup.rotation.x,
        y: this.earthGroup.rotation.y,
      });
    }
  }

  /**
   * 获取指定屏幕点的国家ID
   */
  getCountryAtScreenPoint(
    _x: number,
    _y: number,
    _raycaster: THREE.Raycaster,
    _countryIdMap: Map<number, string>
  ): string | null {
    // 实现像素拾取逻辑
    // 这里需要传入渲染的canvas和raycaster
    return null;
  }

  /**
   * 更新标记点状态
   */
  updateMarkerState(
    countryId: string,
    state: 'locked' | 'partial' | 'completed'
  ) {
    const marker = this.markers.get(countryId);
    if (!marker) return;

    const material = marker.material as THREE.MeshStandardMaterial;
    
    switch (state) {
      case 'locked':
        material.color.setHex(0x666666);
        material.emissive.setHex(0x333333);
        material.opacity = 0.4;
        break;
      case 'partial':
        material.color.setHex(0xd4af37);
        material.emissive.setHex(0xd4af37);
        material.opacity = 1;
        break;
      case 'completed':
        material.color.setHex(0xffd700);
        material.emissive.setHex(0xffd700);
        material.opacity = 1;
        break;
    }
  }

  /**
   * 设置旋转变化回调
   */
  setOnRotationChange(callback: (rotation: { x: number; y: number }) => void) {
    this.onRotationChange = callback;
  }

  /**
   * 销毁控制器
   */
  destroy() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.markers.clear();
    this.camera = null;
    this.earthGroup = null;
  }
}

export const earthController = new EarthController();
