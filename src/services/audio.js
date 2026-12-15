/**
 * Web Audio API 기반 스테이지 효과음 합성기
 * 외부 오디오 파일 없이 정적 웹 환경에서 즉시 작동합니다.
 */
class StageAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCountdownTick(num) {
    if (num > 0) {
      this.playTone(523.25, 0.14, 'triangle', 0.16);
    } else {
      this.playTone(783.99, 0.25, 'triangle', 0.2);
      this.playTone(1046.5, 0.3, 'sine', 0.16, 0.08);
    }
  }

  playTap() {
    this.playTone(660, 0.06, 'sine', 0.1);
  }

  playBell() {
    this.playTone(880, 0.35, 'sine', 0.15);
    this.playTone(1318.5, 0.28, 'triangle', 0.08, 0.02);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.15, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.18, 0.18);
  }

  playWrong() {
    this.playTone(220, 0.18, 'sawtooth', 0.1, 0);
    this.playTone(185, 0.25, 'sawtooth', 0.1, 0.14);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.16, idx * 0.11);
    });
  }
}

export const stageAudio = new StageAudioEngine();
