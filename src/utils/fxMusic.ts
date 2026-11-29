/**
 * FX 模拟器背景音乐引擎
 *
 * 用 Web Audio 实时合成氛围音，不依赖任何外部音频文件/CDN：
 * 离线可用、零版权风险、打包体积不增加（代价是只有氛围层，没有真实曲目）。
 * 浏览器要求音频必须在用户手势里启动，所以 play() 只在点击时调用。
 */

type Layer = {
  type: OscillatorType
  /** 基频 Hz */
  freq: number
  /** 失谐，用于做出合唱感 */
  detune?: number
  gain: number
  filter?: { type: BiquadFilterType; freq: number; q?: number }
  /** 用 LFO 缓慢调制滤波器截止频率，制造呼吸感 */
  lfo?: { rate: number; depth: number }
}

type Preset = {
  layers: Layer[]
  /** 底噪层：模拟磁带/机房底噪 */
  noise?: { gain: number; cutoff: number }
  /** 节奏脉冲（心跳/霓虹的鼓点） */
  pulse?: { interval: number; freq: number; gain: number; decay: number }
}

const PRESETS: Record<string, Preset> = {
  // 深空氛围：极低的两个正弦长音 + 缓慢扫频
  deepspace: {
    layers: [
      { type: 'sine', freq: 55, gain: 0.5, filter: { type: 'lowpass', freq: 320 }, lfo: { rate: 0.06, depth: 120 } },
      { type: 'sine', freq: 82.41, detune: 6, gain: 0.32, filter: { type: 'lowpass', freq: 420 }, lfo: { rate: 0.045, depth: 160 } },
      { type: 'sine', freq: 164.81, gain: 0.12, filter: { type: 'lowpass', freq: 900 } },
    ],
    noise: { gain: 0.05, cutoff: 1400 },
  },
  // 霓虹战场：锯齿波 + 4Hz 颤音，偏紧张
  neon: {
    layers: [
      { type: 'sawtooth', freq: 110, gain: 0.22, filter: { type: 'lowpass', freq: 1100, q: 6 }, lfo: { rate: 4, depth: 500 } },
      { type: 'sawtooth', freq: 164.81, detune: -8, gain: 0.18, filter: { type: 'lowpass', freq: 900, q: 4 } },
      { type: 'square', freq: 55, gain: 0.14, filter: { type: 'lowpass', freq: 500 } },
    ],
    pulse: { interval: 0.5, freq: 220, gain: 0.12, decay: 0.12 },
  },
  // 静谧时光：柔和三和弦，几乎只有空气感
  quiet: {
    layers: [
      { type: 'triangle', freq: 196, gain: 0.28, filter: { type: 'lowpass', freq: 700 } },
      { type: 'triangle', freq: 246.94, gain: 0.2, filter: { type: 'lowpass', freq: 700 } },
      { type: 'sine', freq: 293.66, gain: 0.14, filter: { type: 'lowpass', freq: 900 }, lfo: { rate: 0.08, depth: 200 } },
    ],
    noise: { gain: 0.03, cutoff: 1200 },
  },
  // 心跳加速：低频双跳，模拟紧张心跳
  heartbeat: {
    layers: [
      { type: 'sine', freq: 98, gain: 0.3, filter: { type: 'lowpass', freq: 400 } },
      { type: 'sine', freq: 146.83, gain: 0.16, filter: { type: 'lowpass', freq: 600 }, lfo: { rate: 0.12, depth: 150 } },
    ],
    pulse: { interval: 0.85, freq: 70, gain: 0.5, decay: 0.22 },
  },
  // 午后 Lofi：暖色三角波 + 磁带底噪
  lofi: {
    layers: [
      { type: 'triangle', freq: 174.61, gain: 0.26, filter: { type: 'lowpass', freq: 800 }, lfo: { rate: 0.05, depth: 120 } },
      { type: 'triangle', freq: 220, detune: 5, gain: 0.18, filter: { type: 'lowpass', freq: 760 } },
      { type: 'sine', freq: 87.31, gain: 0.2, filter: { type: 'lowpass', freq: 300 } },
    ],
    noise: { gain: 0.06, cutoff: 900 },
  },
}

export class FxMusicEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private sources: AudioScheduledSourceNode[] = []
  private pulseTimer: ReturnType<typeof setInterval> | null = null
  private volume = 0.3
  private trackId: string | null = null
  /** 每次播放/停止都自增，用来丢弃"上一次 stop 的延迟清理" */
  private generation = 0

  get playing(): boolean {
    return this.trackId !== null
  }

  get current(): string | null {
    return this.trackId
  }

  /** 浏览器是否支持 Web Audio（SSR / 老浏览器 / 无音频设备时会为 false） */
  static isSupported(): boolean {
    return typeof window !== 'undefined' && !!(window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume))
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05)
    }
  }

  /** 播放指定曲目；切换曲目时先停旧音源再起新音源 */
  async play(trackId: string): Promise<boolean> {
    const preset = PRESETS[trackId] ?? PRESETS.quiet
    try {
      const ctx = this.ensureContext()
      if (!ctx) return false
      // 自动播放策略：必须在用户手势里 resume
      if (ctx.state === 'suspended') await ctx.resume()

      this.stopSources()
      this.generation++

      const master = this.master as GainNode
      master.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.05)

      for (const layer of preset.layers) {
        this.buildLayer(ctx, master, layer)
      }
      if (preset.noise) this.buildNoise(ctx, master, preset.noise)
      if (preset.pulse) this.buildPulse(ctx, master, preset.pulse)

      this.trackId = trackId
      return true
    } catch {
      // 无音频设备 / 被策略拦截：静默失败，不影响其他功能
      this.trackId = null
      return false
    }
  }

  stop(): void {
    this.trackId = null
    const gen = ++this.generation
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05)
    }
    // 让淡出跑完再断开，避免"啪"的爆音；期间若重新播放则丢弃这次清理
    setTimeout(() => {
      if (gen === this.generation) this.stopSources()
    }, 260)
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx
    const Ctor = typeof window !== 'undefined'
      ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
      : undefined
    if (!Ctor) return null

    const ctx = new Ctor()
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    this.ctx = ctx
    this.master = master
    return ctx
  }

  private buildLayer(ctx: AudioContext, master: GainNode, layer: Layer): void {
    const osc = ctx.createOscillator()
    osc.type = layer.type
    osc.frequency.value = layer.freq
    if (layer.detune) osc.detune.value = layer.detune

    const gain = ctx.createGain()
    gain.gain.value = layer.gain

    let tail: AudioNode = osc
    if (layer.filter) {
      const filter = ctx.createBiquadFilter()
      filter.type = layer.filter.type
      filter.frequency.value = layer.filter.freq
      if (layer.filter.q) filter.Q.value = layer.filter.q
      tail.connect(filter)
      tail = filter

      if (layer.lfo) {
        const lfo = ctx.createOscillator()
        lfo.frequency.value = layer.lfo.rate
        const lfoGain = ctx.createGain()
        lfoGain.gain.value = layer.lfo.depth
        lfo.connect(lfoGain).connect(filter.frequency)
        lfo.start()
        this.sources.push(lfo)
      }
    }
    tail.connect(gain).connect(master)
    osc.start()
    this.sources.push(osc)
  }

  private buildNoise(ctx: AudioContext, master: GainNode, noise: { gain: number; cutoff: number }): void {
    const length = Math.floor(ctx.sampleRate * 2)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1

    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = noise.cutoff

    const gain = ctx.createGain()
    gain.gain.value = noise.gain

    src.connect(filter).connect(gain).connect(master)
    src.start()
    this.sources.push(src)
  }

  private buildPulse(ctx: AudioContext, master: GainNode, pulse: Preset['pulse']): void {
    if (!pulse) return
    const thump = () => {
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(pulse.freq * 1.6, now)
      osc.frequency.exponentialRampToValueAtTime(pulse.freq, now + pulse.decay)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(pulse.gain, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + pulse.decay)

      osc.connect(gain).connect(master)
      osc.start(now)
      osc.stop(now + pulse.decay + 0.02)
    }
    thump()
    this.pulseTimer = setInterval(thump, pulse.interval * 1000)
  }

  private stopSources(): void {
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer)
      this.pulseTimer = null
    }
    for (const src of this.sources) {
      try {
        src.stop()
      } catch {
        // 已经停过
      }
      try {
        src.disconnect()
      } catch {
        // ignore
      }
    }
    this.sources = []
    this.trackId = null
  }
}

/** 全局单例：整个应用只保留一个 AudioContext，避免切换页面后残留音源 */
export const fxMusic = new FxMusicEngine()
