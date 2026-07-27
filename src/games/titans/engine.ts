import { AudioEngine, N, PENTA } from '../../shared/audio';
import { monster } from '../../shared/monster';
import { TITANS } from './titans';
import { BAR, SONG_END, buildSong, sectionOf, type Note, type Song } from './song';

export const LANE_X = [66.7, 200, 333.3];
export const HIT_Y = 400;

const APPROACH = 1.55; // seconds a demon is visible
const W_PERF = 0.09;
const W_GREAT = 0.15;
const W_GOOD = 0.22;

type Grade = 'perfect' | 'great' | 'good';

interface GameState {
  started: number;
  evIdx: number;
  running: boolean;
  score: number;
  combo: number;
  best: number;
  crowd: number;
  hype: number;
  power: [number, number, number];
  counts: { perfect: number; great: number; good: number; miss: number };
  converted: number;
  fans: number;
  pentaIdx: number;
}

function newGameState(): GameState {
  return {
    started: 0,
    evIdx: 0,
    running: false,
    score: 0,
    combo: 0,
    best: 0,
    crowd: 45,
    hype: 0,
    power: [0.5, 0.5, 0.5],
    counts: { perfect: 0, great: 0, good: 0, miss: 0 },
    converted: 0,
    fans: 0,
    pentaIdx: 0,
  };
}

export interface GameResults {
  stars: number;
  score: number;
  converted: number;
  bestCombo: number;
  perfect: number;
  mix: [number, number, number];
}

export interface GameDom {
  lanes: HTMLDivElement;
  laneEls: HTMLDivElement[];
  titanEls: HTMLDivElement[];
  ringEls: HTMLDivElement[];
  crowd: HTMLDivElement;
  meter: HTMLDivElement;
  score: HTMLDivElement;
  combo: HTMLDivElement;
  banner: HTMLDivElement;
  hype: HTMLDivElement;
}

export interface GameCallbacks {
  onFinish: (results: GameResults) => void;
}

export class GameEngine {
  private audio: AudioEngine | null = null;
  private song: Song = { events: [], notes: [] };
  private G: GameState = newGameState();
  private lastSection = '';
  private rafId = 0;
  private disposed = false;
  private dom: GameDom;
  private callbacks: GameCallbacks;

  constructor(dom: GameDom, callbacks: GameCallbacks) {
    this.dom = dom;
    this.callbacks = callbacks;
  }

  private songTime(): number {
    return this.audio!.currentTime - this.G.started;
  }

  tap(lane: number): void {
    const laneEl = this.dom.laneEls[lane];
    laneEl.classList.add('lit');
    setTimeout(() => laneEl.classList.remove('lit'), 90);
    if (!this.G.running || !this.audio) return;
    const audio = this.audio;
    if (audio.ctx.state !== 'running') audio.resume();
    const G = this.G;
    const now = this.songTime();

    /* freestyle: four bars where nothing you press is wrong */
    if (sectionOf(Math.floor(now / BAR)) === 'free') {
      audio.pling(audio.currentTime, PENTA[G.pentaIdx++ % PENTA.length], 0.34);
      G.score += 120;
      G.crowd = Math.min(100, G.crowd + 1.1);
      this.bounce(lane);
      this.popup(lane, HIT_Y - 30, '♪', TITANS[lane].color);
      this.sparks(lane, HIT_Y, TITANS[lane].color);
      return;
    }

    /* find the closest un-judged note in this lane */
    let best: Note | null = null;
    let bd = 1e9;
    for (const n of this.song.notes) {
      if (n.lane !== lane || n.hit || n.dead) continue;
      const d = Math.abs(n.t - now);
      if (n.t - now > W_GOOD) break;
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    if (best && bd <= W_GOOD) this.judge(best, bd);
    else audio.pling(audio.currentTime, 180, 0.07); // soft whiff, no penalty
  }

  private judge(n: Note, d: number): void {
    const audio = this.audio!;
    const G = this.G;
    n.hit = true;
    const grade: Grade = d <= W_PERF ? 'perfect' : d <= W_GREAT ? 'great' : 'good';
    const gain = { perfect: 0.1, great: 0.08, good: 0.05 }[grade];
    const base = { perfect: 300, great: 200, good: 100 }[grade];
    const label = { perfect: 'PERFECT!', great: 'GREAT!', good: 'OK!' }[grade];
    G.counts[grade]++;
    G.combo++;
    G.best = Math.max(G.best, G.combo);
    G.power[n.lane] = Math.min(1, G.power[n.lane] + gain);
    G.crowd = Math.min(100, G.crowd + { perfect: 2.0, great: 1.4, good: 0.9 }[grade]);
    G.score += Math.round(base * (1 + Math.min(G.combo, 50) / 25) * (G.hype > 0 ? 2 : 1));
    G.converted++;

    audio.pling(audio.currentTime, grade === 'perfect' ? N.E5 : N.Cs5, 0.22);
    this.bounce(n.lane);
    this.popup(n.lane, HIT_Y - 34, label, grade === 'perfect' ? '#FFE27A' : '#fff');
    this.sparks(n.lane, HIT_Y, TITANS[n.lane].color);
    this.convert(n);
    this.addFan(n.lane);
    if (G.crowd >= 100 && G.hype <= 0) this.startHype();
  }

  private missNote(n: Note): void {
    const G = this.G;
    n.dead = true;
    G.counts.miss++;
    G.combo = 0;
    G.power[n.lane] = Math.max(0, G.power[n.lane] - 0.25);
    G.crowd = Math.max(0, G.crowd - 7);
    this.audio!.thud(this.audio!.currentTime);
    this.popup(n.lane, HIT_Y - 20, 'MISS', '#C9B6D8');
    if (n.el) {
      const el = n.el;
      el.style.transition = 'transform .3s, opacity .3s';
      el.style.transform += ' rotate(28deg)';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 320);
      n.el = null;
    }
    this.removeFan();
  }

  private convert(n: Note): void {
    if (!n.el) return;
    n.el.innerHTML = monster({
      body: TITANS[n.lane].color,
      belly: '#FFF3D6',
      w: 96,
      mouth: 'open',
      eyes: 'big',
      tongue: true,
    });
    n.el.style.transition = 'transform .42s ease-out, opacity .42s';
    const cur = n.el.style.transform;
    const el = n.el;
    requestAnimationFrame(() => {
      el.style.transform = cur + ' scale(1.5)';
      el.style.opacity = '0';
    });
    n.el = null;
    setTimeout(() => el.remove(), 440);
  }

  /* ---------------- feedback bits ---------------- */
  private bounce(l: number): void {
    const titan = this.dom.titanEls[l];
    const ring = this.dom.ringEls[l];
    titan.classList.remove('hit');
    void titan.offsetWidth;
    titan.classList.add('hit');
    ring.classList.remove('go');
    void ring.offsetWidth;
    ring.classList.add('go');
  }

  private popup(lane: number, y: number, txt: string, col?: string): void {
    const p = document.createElement('div');
    p.className = 'pop disp';
    p.textContent = txt;
    p.style.color = col || '#fff';
    p.style.left = LANE_X[lane] + 'px';
    p.style.top = y + 'px';
    this.dom.lanes.appendChild(p);
    setTimeout(() => p.remove(), 640);
  }

  private sparks(lane: number, y: number, col: string): void {
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const a = Math.random() * Math.PI * 2;
      const r = 26 + Math.random() * 40;
      s.style.cssText = `left:${LANE_X[lane]}px;top:${y}px;background:${col};
      --dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 16}px`;
      this.dom.lanes.appendChild(s);
      setTimeout(() => s.remove(), 620);
    }
  }

  private addFan(lane: number): void {
    const G = this.G;
    if (G.fans >= 26) return;
    G.fans++;
    const f = document.createElement('div');
    f.className = 'fan';
    f.style.left = Math.random() * 370 + 'px';
    f.style.animationDelay = (-Math.random()).toFixed(2) + 's';
    f.style.zIndex = String(Math.floor(Math.random() * 5));
    f.innerHTML = monster({ body: TITANS[lane].color, belly: '#FFF3D6', w: 40, mouth: 'open', arms: false });
    this.dom.crowd.appendChild(f);
  }

  private removeFan(): void {
    const last = this.dom.crowd.lastElementChild;
    if (last) {
      last.remove();
      this.G.fans--;
    }
  }

  private banner(txt: string, col?: string): void {
    const el = this.dom.banner;
    el.textContent = txt;
    el.style.color = col || '#fff';
    el.classList.remove('go');
    void el.offsetWidth;
    el.classList.add('go');
  }

  private startHype(): void {
    this.G.hype = BAR * 8;
    this.banner('HYPE!', '#FFD84A');
    this.dom.hype.style.opacity = '1';
  }

  private schedule(): void {
    const audio = this.audio!;
    const now = this.songTime();
    while (this.G.evIdx < this.song.events.length && this.song.events[this.G.evIdx][0] < now + 0.25) {
      const e = this.song.events[this.G.evIdx++];
      const t = this.G.started + e[0];
      if (t < audio.currentTime) continue;
      switch (e[1]) {
        case 'kick':
          audio.kick(t);
          break;
        case 'clap':
          audio.clap(t);
          break;
        case 'hat':
          audio.hat(t, e[2]);
          break;
        case 'bass':
          audio.bass(t, e[2], e[3]);
          break;
        case 'stab':
          audio.stab(t, e[2], e[3]);
          break;
        case 'lead':
          audio.lead(t, e[2], e[3]);
          break;
      }
    }
  }

  private frame = (): void => {
    if (this.disposed || !this.G.running) return;
    this.rafId = requestAnimationFrame(this.frame);
    const audio = this.audio!;
    const G = this.G;
    const now = this.songTime();
    this.schedule();

    /* section banners */
    const sec = sectionOf(Math.floor(now / BAR));
    if (sec !== this.lastSection) {
      this.lastSection = sec;
      if (sec === 'chorus') this.banner('CHORUS!', '#7BE86B');
      if (sec === 'free') this.banner('FREESTYLE!', '#FFD84A');
      if (sec === 'final') this.banner('BIG FINISH!', '#FF9AD1');
    }

    /* spawn + move demons */
    for (const n of this.song.notes) {
      if (n.hit || n.dead) continue;
      const dt = n.t - now;
      if (dt > APPROACH) break;
      if (dt < -W_GOOD) {
        this.missNote(n);
        continue;
      }
      if (!n.el) {
        const d = document.createElement('div');
        d.className = 'demon';
        d.innerHTML = monster({
          body: TITANS[n.lane].color,
          belly: '#C9B6D8',
          w: 96,
          horns: true,
          mouth: 'open',
          eyes: 'wide',
          dull: true,
          tilt: Math.random() * 16 - 8,
        });
        this.dom.lanes.appendChild(d);
        n.el = d;
      }
      const p = 1 - dt / APPROACH;
      n.el.style.transform = `translate3d(${LANE_X[n.lane]}px, ${-70 + p * (HIT_Y + 70)}px, 0)`;
    }

    /* hype */
    if (G.hype > 0) {
      G.hype -= 1 / 60;
      G.crowd = Math.max(0, G.crowd - 9 / 60);
      if (G.hype <= 0) {
        G.hype = 0;
        G.crowd = 45;
        this.dom.hype.style.opacity = '0';
      }
    }

    /* --- THE SIGNATURE MECHANIC: mix follows performance --- */
    const k = audio.currentTime;
    const cur = [audio.gLead, audio.gBass, audio.gChord];
    for (let i = 0; i < 3; i++) {
      const p = G.power[i];
      cur[i].gain.setTargetAtTime(Math.pow(p, 1.4) * 0.62, k, 0.1);
      this.dom.titanEls[i].classList.toggle('flat', p < 0.18);
      this.dom.titanEls[i].style.opacity = (0.55 + p * 0.45).toFixed(2);
    }

    /* HUD */
    this.dom.meter.style.width = G.crowd + '%';
    this.dom.score.textContent = G.score.toLocaleString();
    this.dom.combo.style.opacity = G.combo >= 4 ? '1' : '0';
    this.dom.combo.textContent = G.combo >= 4 ? G.combo + ' COMBO' : '';

    if (now > SONG_END) this.finish();
  };

  start(): void {
    if (!this.audio) this.audio = new AudioEngine();
    const audio = this.audio;
    audio.unlock();
    audio.resume();

    this.dom.crowd.innerHTML = '';
    this.dom.lanes.querySelectorAll('.demon,.pop,.spark').forEach((e) => e.remove());

    this.song = buildSong();
    this.G = newGameState();
    this.lastSection = '';
    this.dom.hype.style.opacity = '0';

    audio.gDrum.gain.cancelScheduledValues(audio.currentTime);
    audio.gDrum.gain.value = 0.9;
    [audio.gLead, audio.gBass, audio.gChord].forEach((g) => {
      g.gain.cancelScheduledValues(audio.currentTime);
      g.gain.value = 0.2;
    });

    this.G.started = audio.currentTime + 0.35;
    this.G.running = true;
    this.banner('GOODBYE WORLD', '#FFE27A');
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this.frame);
  }

  private finish(): void {
    const audio = this.audio!;
    const G = this.G;
    G.running = false;
    [audio.gLead, audio.gBass, audio.gChord, audio.gDrum].forEach((g) => g.gain.setTargetAtTime(0, audio.currentTime, 0.4));
    const total = this.song.notes.length;
    const hits = G.counts.perfect + G.counts.great + G.counts.good;
    const acc = total > 0 ? hits / total : 0;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.45 ? 1 : 0;
    this.callbacks.onFinish({
      stars,
      score: G.score,
      converted: G.converted,
      bestCombo: G.best,
      perfect: G.counts.perfect,
      mix: [Math.round(G.power[0] * 100), Math.round(G.power[1] * 100), Math.round(G.power[2] * 100)],
    });
  }

  /**
   * Quits the run early. Same teardown as finish() — loop halted, every layer
   * faded out — but no results, because the player chose to walk away rather
   * than reach the end of the song.
   */
  stop(): void {
    if (!this.G.running) return;
    this.G.running = false;
    cancelAnimationFrame(this.rafId);
    const audio = this.audio;
    if (audio) {
      [audio.gLead, audio.gBass, audio.gChord, audio.gDrum].forEach((g) =>
        g.gain.setTargetAtTime(0, audio.currentTime, 0.25),
      );
    }
    this.dom.hype.style.opacity = '0';
  }

  /** Called when the tab/page regains visibility — iOS Safari can silently
   *  re-suspend (or 'interrupt') the AudioContext at any point, not just at launch. */
  resumeAudio(): void {
    this.audio?.resume();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
  }
}
