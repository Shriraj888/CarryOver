// Zero-dependency Web Audio synthesizer for crisp tactile game feedback.
class SoundEngine {
  constructor() {
    this.ctx = null
    this.muted = false
  }

  ensure() {
    if (this.muted) return null
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  tone(freq, dur, type = 'triangle', gainVal = 0.08, delay = 0, freqEnd = null) {
    const ctx = this.ensure()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (freqEnd != null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  click(pitch = 1) {
    this.tone(420 * pitch, 0.045, 'triangle', 0.07, 0, 260 * pitch)
  }

  drop(fillRatio = 0.5) {
    const f = 290 + Math.min(1, fillRatio) * 280
    this.tone(f, 0.09, 'sine', 0.09, 0, f * 1.18)
  }

  remove() {
    this.tone(300, 0.07, 'triangle', 0.06, 0, 190)
  }

  snip() {
    this.tone(920, 0.04, 'square', 0.045, 0, 420)
    this.tone(1180, 0.05, 'triangle', 0.05, 0.035, 620)
  }

  slam() {
    // Heavy rate-limit shutter drop + buzz
    this.tone(150, 0.28, 'sawtooth', 0.14, 0, 44)
    this.tone(92, 0.35, 'square', 0.08, 0.02, 38)
    this.tone(620, 0.12, 'square', 0.05, 0.06, 290)
  }

  guillotine() {
    this.tone(1400, 0.14, 'sawtooth', 0.09, 0, 180)
    this.tone(110, 0.32, 'square', 0.14, 0.1, 40)
  }

  glitch() {
    this.tone(240, 0.14, 'sawtooth', 0.08, 0, 165)
    this.tone(180, 0.18, 'square', 0.065, 0.11, 110)
  }

  flood() {
    this.tone(540, 0.07, 'sine', 0.05, 0, 680)
  }

  scan() {
    this.tone(280, 0.55, 'sine', 0.065, 0, 880)
    this.tone(420, 0.55, 'triangle', 0.04, 0.08, 1260)
  }

  typeTick() {
    this.tone(640 + Math.random() * 140, 0.018, 'triangle', 0.016)
  }

  success() {
    const notes = [392, 493.88, 587.33, 783.99]
    notes.forEach((n, i) => {
      this.tone(n, 0.24, 'triangle', 0.085, i * 0.065)
    })
  }

  victory() {
    const notes = [392, 493.88, 587.33, 659.25, 783.99, 987.77]
    notes.forEach((n, i) => {
      this.tone(n, 0.36, 'triangle', 0.09, i * 0.075)
    })
  }

  lose() {
    this.tone(260, 0.25, 'sawtooth', 0.07, 0, 210)
    this.tone(195, 0.4, 'sawtooth', 0.08, 0.22, 95)
  }
}

export const sound = new SoundEngine()
