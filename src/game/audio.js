// Tactile desktop foley synthesizer (Web Audio API, zero external audio assets).
const MUTE_KEY = 'carryover_muted_v1'

class SoundEngine {
  constructor() {
    this.ctx = null
    this.muted = this._loadMuted()
    this.noiseBuffer = null
  }

  _loadMuted() {
    try {
      return typeof window !== 'undefined' && window.localStorage?.getItem(MUTE_KEY) === '1'
    } catch {
      return false
    }
  }

  setMuted(next) {
    this.muted = Boolean(next)
    try {
      if (typeof window !== 'undefined') {
        window.localStorage?.setItem(MUTE_KEY, this.muted ? '1' : '0')
      }
    } catch {
      // ignore storage errors
    }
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

  _getNoiseBuffer(ctx) {
    if (this.noiseBuffer) return this.noiseBuffer
    const length = Math.floor(ctx.sampleRate * 0.5)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let b0 = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      b0 = 0.7 * b0 + white * 0.3
      data[i] = b0
    }
    this.noiseBuffer = buffer
    return buffer
  }

  noise(dur, filterFreq = 1200, filterType = 'bandpass', gainVal = 0.06, delay = 0, q = 1.2) {
    const ctx = this.ensure()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const src = ctx.createBufferSource()
    src.buffer = this._getNoiseBuffer(ctx)
    const filter = ctx.createBiquadFilter()
    filter.type = filterType
    filter.frequency.setValueAtTime(filterFreq, now)
    filter.Q.setValueAtTime(q, now)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    src.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    src.start(now)
    src.stop(now + dur + 0.02)
  }

  tone(freq, dur, type = 'triangle', gainVal = 0.075, delay = 0, freqEnd = null) {
    const ctx = this.ensure()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (freqEnd != null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + dur)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  // Soft wooden switch tick
  click(pitch = 1) {
    this.tone(360 * pitch, 0.04, 'triangle', 0.055, 0, 210 * pitch)
    this.noise(0.025, 1900, 'highpass', 0.018, 0, 0.9)
  }

  // Crisp paper pickup rustle
  grab() {
    this.noise(0.055, 2200, 'bandpass', 0.038, 0, 1.4)
    this.tone(240, 0.035, 'sine', 0.03, 0, 310)
  }

  // Flick + wooden marimba/case thud rising on warm pentatonic scale
  drop(fillRatio = 0.5) {
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
    const idx = Math.min(scale.length - 1, Math.floor(Math.max(0, fillRatio) * scale.length))
    const note = scale[idx]
    this.noise(0.06, 1600, 'bandpass', 0.032, 0, 1.1)
    this.tone(note, 0.13, 'triangle', 0.08, 0.02, note * 1.04)
    this.tone(135, 0.08, 'sine', 0.065, 0.03, 88)
  }

  // Light reverse pop removing a slip from the case
  remove() {
    this.noise(0.04, 1500, 'bandpass', 0.028, 0, 1.0)
    this.tone(330, 0.075, 'triangle', 0.055, 0, 195)
  }

  // Physical brass scissors double-snip (cautionary dull twang if risky cut)
  snip(isRisky = false) {
    this.noise(0.035, 3600, 'highpass', 0.045, 0, 2.0)
    this.tone(1080, 0.045, 'triangle', 0.045, 0, 460)
    this.tone(1360, 0.055, 'triangle', 0.04, 0.032, 680)
    if (isRisky) {
      this.tone(215, 0.22, 'sawtooth', 0.05, 0.07, 150)
    }
  }

  // Heavy iron shutter drop + brass latch rattle
  slam() {
    this.tone(125, 0.3, 'sawtooth', 0.11, 0, 42)
    this.tone(78, 0.34, 'triangle', 0.14, 0.01, 34)
    this.noise(0.18, 520, 'lowpass', 0.085, 0, 0.8)
    this.noise(0.09, 2100, 'bandpass', 0.045, 0.06, 1.6)
    this.tone(420, 0.07, 'square', 0.025, 0.09, 280)
  }

  // Mechanical paper shredder crunch + descending whirr
  guillotine() {
    this.noise(0.28, 1750, 'bandpass', 0.1, 0, 0.7)
    this.noise(0.16, 3200, 'highpass', 0.05, 0.04, 1.0)
    this.tone(680, 0.18, 'sawtooth', 0.065, 0, 140)
    this.tone(130, 0.28, 'triangle', 0.1, 0.12, 48)
  }

  // Confused bot wobble vocalization
  glitch() {
    this.tone(290, 0.12, 'triangle', 0.075, 0, 215)
    this.tone(220, 0.18, 'sawtooth', 0.045, 0.09, 145)
  }

  // Pneumatic brass chute puff + hollow tube thwump (Level 3 flood)
  flood() {
    this.noise(0.11, 2400, 'bandpass', 0.045, 0, 1.6)
    this.tone(190, 0.12, 'sine', 0.065, 0.05, 340)
    this.tone(280, 0.07, 'triangle', 0.04, 0.1, 180)
  }

  // Golden Capture magnet sweep + heavy folio snap
  scan() {
    const chord = [293.66, 369.99, 440, 587.33]
    chord.forEach((f, i) => {
      this.tone(f, 0.42, 'sine', 0.048, i * 0.065, f * 1.48)
    })
    this.noise(0.45, 1900, 'bandpass', 0.025, 0.02, 2.2)
  }

  // Heavy rubber-stamp thump for folio latch / briefing pass
  stamp() {
    this.tone(155, 0.095, 'triangle', 0.11, 0, 62)
    this.noise(0.055, 950, 'bandpass', 0.055, 0, 0.9)
  }

  // Subtle soft typewriter tick while bot replies
  typeTick() {
    this.noise(0.014, 2800 + Math.random() * 600, 'bandpass', 0.012, 0, 2.4)
  }

  // Warm analog marimba success chime
  success() {
    const notes = [392, 493.88, 587.33, 783.99]
    notes.forEach((n, i) => {
      this.tone(n, 0.28, 'triangle', 0.08, i * 0.07)
      this.tone(n * 2, 0.12, 'sine', 0.02, i * 0.07)
    })
  }

  // Full celebratory warm brass-marimba arpeggio
  victory() {
    const notes = [329.63, 392, 493.88, 587.33, 659.25, 783.99]
    notes.forEach((n, i) => {
      this.tone(n, 0.42, 'triangle', 0.08, i * 0.075)
      this.tone(n * 0.5, 0.36, 'sine', 0.035, i * 0.075)
    })
    this.stamp()
  }

  // Gentle sympathetic descend
  lose() {
    this.tone(293.66, 0.28, 'triangle', 0.07, 0, 233.08)
    this.tone(220, 0.42, 'triangle', 0.075, 0.2, 130.81)
  }
}

export const sound = new SoundEngine()
