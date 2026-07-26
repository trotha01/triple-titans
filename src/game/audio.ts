/* =====================================================================
   AUDIO ENGINE — everything is synthesized so layers can mute/unmute in
   real time. Pop, 126 BPM, A major, vi–IV–I–V (F#m D A E).
   ===================================================================== */

/** iOS 16.4+ exposes navigator.audioSession; not yet in lib.dom.d.ts. */
interface AudioSessionCapableNavigator extends Navigator {
  audioSession?: { type: string };
}

export class AudioEngine {
  readonly ctx: AudioContext;
  readonly master: GainNode;
  readonly gDrum: GainNode;
  readonly gLead: GainNode;
  readonly gBass: GainNode;
  readonly gChord: GainNode;
  private readonly noiseBuf: AudioBuffer;

  constructor() {
    /* On iOS the physical ring/silent switch mutes Web Audio under the default
       'auto' session. 'playback' opts into media behaviour so the game is
       audible with the switch flipped to silent. */
    const nav = navigator as AudioSessionCapableNavigator;
    if (nav.audioSession) nav.audioSession.type = 'playback';

    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    comp.connect(this.ctx.destination);
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.85;
    this.master.connect(comp);

    const mk = (v: number) => {
      const g = this.ctx.createGain();
      g.gain.value = v;
      g.connect(this.master);
      return g;
    };
    this.gDrum = mk(0.9);
    this.gLead = mk(0.5);
    this.gBass = mk(0.5);
    this.gChord = mk(0.5);

    this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  get currentTime(): number {
    return this.ctx.currentTime;
  }

  /**
   * iOS Safari puts the context into 'interrupted' (not just 'suspended') after
   * backgrounding, a phone call, Siri, or a Control Center audio-route change —
   * a WebKit-only state that silently never resumes if you only check 'suspended'.
   */
  resume(): void {
    if (this.ctx.state !== 'running') this.ctx.resume();
  }

  /** Unlocks the context on iOS Safari by starting a real (silent) buffer source
   *  synchronously inside a user gesture — resume() alone isn't always enough. */
  unlock(): void {
    const buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.ctx.destination);
    src.start(0);
  }

  private noiseSrc(): AudioBufferSourceNode {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    return s;
  }

  private env(g: GainNode, t: number, a: number, d: number, peak: number): void {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  kick(t: number): void {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    this.env(g, t, 0.002, 0.3, 1);
    o.connect(g).connect(this.gDrum);
    o.start(t);
    o.stop(t + 0.34);
  }

  clap(t: number): void {
    for (let i = 0; i < 3; i++) {
      const s = this.noiseSrc();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      f.type = 'bandpass';
      f.frequency.value = 1700;
      f.Q.value = 1.1;
      this.env(g, t + i * 0.011, 0.001, 0.13, 0.42);
      s.connect(f).connect(g).connect(this.gDrum);
      s.start(t + i * 0.011);
      s.stop(t + 0.2);
    }
  }

  hat(t: number, open: number): void {
    const s = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    f.type = 'highpass';
    f.frequency.value = 7600;
    this.env(g, t, 0.001, open ? 0.14 : 0.032, open ? 0.16 : 0.13);
    s.connect(f).connect(g).connect(this.gDrum);
    s.start(t);
    s.stop(t + 0.22);
  }

  bass(t: number, f: number, dur: number): void {
    const o = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = f;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, t);
    lp.frequency.exponentialRampToValueAtTime(320, t + dur);
    this.env(g, t, 0.006, dur, 0.5);
    o.connect(lp).connect(g).connect(this.gBass);
    o.start(t);
    o.stop(t + dur + 0.06);
  }

  stab(t: number, freqs: number[], dur: number): void {
    freqs.forEach((f, i) => {
      const o = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f * (i === 1 ? 1.004 : 1);
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      this.env(g, t, 0.008, dur, 0.17);
      o.connect(lp).connect(g).connect(this.gChord);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  lead(t: number, f: number, dur: number): void {
    const o = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = 'square';
    o2.type = 'triangle';
    o.frequency.value = f;
    o2.frequency.value = f * 2.005;
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    const v = this.ctx.createOscillator();
    const va = this.ctx.createGain();
    v.frequency.value = 5.4;
    va.gain.value = f * 0.008;
    v.connect(va);
    va.connect(o.frequency);
    v.start(t);
    v.stop(t + dur + 0.1);
    this.env(g, t, 0.012, dur, 0.3);
    o.connect(lp);
    o2.connect(lp);
    lp.connect(g).connect(this.gLead);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.06);
    o2.stop(t + dur + 0.06);
  }

  pling(t: number, f: number, vol?: number): void {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    this.env(g, t, 0.003, 0.32, vol ?? 0.3);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.4);
  }

  thud(t: number): void {
    const s = this.noiseSrc();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    f.type = 'lowpass';
    f.frequency.value = 420;
    this.env(g, t, 0.003, 0.22, 0.34);
    s.connect(f).connect(g).connect(this.master);
    s.start(t);
    s.stop(t + 0.3);
  }
}

/* ---------------- note frequency table ---------------- */
export const N = {
  A2: 110, B2: 123.47, Cs3: 138.59, D3: 146.83, E3: 164.81, Fs3: 185, Gs3: 207.65,
  A3: 220, B3: 246.94, Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, Gs4: 415.3,
  A4: 440, B4: 493.88, Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, A5: 880,
};

export const PENTA = [N.A4, N.B4, N.Cs5, N.E5, N.Fs5, N.A5];
