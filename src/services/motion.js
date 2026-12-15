/**
 * 스마트폰 흔들기(DeviceMotion 가속도 센서) 감지기
 * - iOS 13+ Safari 권한 요청 지원
 * - 센서 미지원 기기/데스크톱 브라우저를 위한 터치 보조 버튼과 호환
 */

export class ShakeDetector {
  constructor({ threshold = 15, cooldownMs = 150, onShake } = {}) {
    this.threshold = threshold;
    this.cooldownMs = cooldownMs;
    this.onShake = onShake || (() => {});
    this.lastShakeAt = 0;
    this.lastX = null;
    this.lastY = null;
    this.lastZ = null;
    this.listening = false;
    this.hasSensorEvent = false;
    this._handler = this._handleMotion.bind(this);
  }

  static needsPermissionPrompt() {
    return (
      typeof DeviceMotionEvent !== 'undefined' &&
      typeof DeviceMotionEvent.requestPermission === 'function'
    );
  }

  async requestPermissionIfNeeded() {
    if (ShakeDetector.needsPermissionPrompt()) {
      try {
        const res = await DeviceMotionEvent.requestPermission();
        return res === 'granted';
      } catch {
        return false;
      }
    }
    return typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
  }

  start() {
    if (this.listening || typeof window === 'undefined') return;
    window.addEventListener('devicemotion', this._handler, { passive: true });
    this.listening = true;
  }

  stop() {
    if (!this.listening || typeof window === 'undefined') return;
    window.removeEventListener('devicemotion', this._handler);
    this.listening = false;
    this.lastX = null;
    this.lastY = null;
    this.lastZ = null;
  }

  _handleMotion(event) {
    this.hasSensorEvent = true;
    const acc = event.acceleration && event.acceleration.x !== null
      ? event.acceleration
      : event.accelerationIncludingGravity;
    if (!acc) return;

    const x = Number(acc.x || 0);
    const y = Number(acc.y || 0);
    const z = Number(acc.z || 0);

    // 순수 가속도가 있으면 벡터 크기 사용, 중력 포함이면 변화량(delta) 사용
    let magnitude = 0;
    if (event.acceleration && event.acceleration.x !== null) {
      magnitude = Math.sqrt(x * x + y * y + z * z);
    } else {
      if (this.lastX !== null) {
        magnitude = Math.abs(x - this.lastX) + Math.abs(y - this.lastY) + Math.abs(z - this.lastZ);
      }
      this.lastX = x;
      this.lastY = y;
      this.lastZ = z;
    }

    const now = Date.now();
    if (magnitude >= this.threshold && now - this.lastShakeAt >= this.cooldownMs) {
      this.lastShakeAt = now;
      this.onShake(magnitude);
    }
  }
}
