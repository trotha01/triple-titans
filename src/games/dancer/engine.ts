import { AudioEngine, N, PENTA } from '../../shared/audio';
import { dancer, type Pose } from './dancer';
import { DEMONS, chevron, demonSvg, type Dir, type DemonKind } from './demons';
import { BAR, SPB, scheduleBar } from './groove';

/* ================= DEMON DISCO ENGINE ================================
   An auto-scroll runner. The street never stops moving, so the dancer is
   forever sliding toward the left edge; every demon danced down shoves her
   back toward the middle. Run out of road and the run is over.
   ==================================================================== */

export const GROUND_Y = 596;
export const START_X = 210;

const SPAWN_X = 450; // just off the right edge
const MAX_X = 300;
const EDGE_X = 18; // she is out of road here

const SPEED_0 = 150; // px/s the world moves at the start
const SPEED_1 = 240; // ...and at the end

/* The economy: at the opening tempo a demon arrives every ~2.5s, and the
   scroll costs her about what one clean move wins back — so perfect play
   holds station, sloppy play walks her into the left edge. A demon that
   gets through costs roughly two clean moves. */
const PUSH_0 = 12; // px/s she loses to the scroll
const PUSH_1 = 22;
const GAIN = 30; // ground won per demon danced down
const LOSS = 48; // ...and lost when one gets through

const STRIKE = 86; // how close a demon has to be to dance it down

const RUN_LEN = 78; // seconds
const PX_PER_M = 22;

/** How the run opens up: each stage adds a move to the vocabulary. */
interface Stage {
  t: number;
  dirs: Dir[];
  gap: number; // beats between spawns
  banner?: string;
}

const STAGES: Stage[] = [
  { t: 0, dirs: ['up'], gap: 5, banner: 'HANDS UP — SWIPE ↑' },
  { t: 14, dirs: ['up', 'down'], gap: 4, banner: 'THE DROP — SWIPE ↓' },
  { t: 28, dirs: ['up', 'down', 'left'], gap: 4, banner: 'SLIDE — SWIPE ←' },
  { t: 42, dirs: ['up', 'down', 'left', 'right'], gap: 3, banner: 'SPIN — SWIPE →' },
  { t: 56, dirs: ['up', 'down', 'left', 'right'], gap: 3 },
  { t: 66, dirs: ['up', 'down', 'left', 'right'], gap: 2, banner: 'BIG FINISH!' },
];

interface Demon {
  kind: DemonKind;
  x: number;
  el: HTMLDivElement;
  dead: boolean;
}

interface DiscoState {
  started: number;
  last: number;
  running: boolean;
  x: number;
  scroll: number;
  score: number;
  combo: number;
  best: number;
  defeated: number;
  missed: number;
  nextBar: number;
  nextSpawnBeat: number;
  stage: number;
  pentaIdx: number;
}

function newState(): DiscoState {
  return {
    started: 0,
    last: 0,
    running: false,
    x: START_X,
    scroll: 0,
    score: 0,
    combo: 0,
    best: 0,
    defeated: 0,
    missed: 0,
    nextBar: 0,
    nextSpawnBeat: 8,
    stage: -1,
    pentaIdx: 0,
  };
}

export interface DiscoResults {
  stars: number;
  score: number;
  defeated: number;
  bestCombo: number;
  distance: number;
  survived: boolean;
}

export interface DiscoDom {
  field: HTMLDivElement;
  dancer: HTMLDivElement;
  /** parallax layers, slowest first; rates below must line up */
  layers: HTMLDivElement[];
  meter: HTMLDivElement;
  score: HTMLDivElement;
  combo: HTMLDivElement;
  banner: HTMLDivElement;
  danger: HTMLDivElement;
}

/** scroll multiplier per parallax layer: skyline, shopfronts, pavement */
const LAYER_RATE = [0.18, 0.5, 1];
/** width of one repeat of each layer's tile strip, kept in sync with dancer.css */
const LAYER_TILE = [200, 260, 120];

export class DiscoEngine {
  private audio: AudioEngine | null = null;
  private G: DiscoState = newState();
  private demons: Demon[] = [];
  private rafId = 0;
  private poseTimer = 0;
  private disposed = false;
  private dom: DiscoDom;
  private onFinish: (r: DiscoResults) => void;

  constructor(dom: DiscoDom, onFinish: (r: DiscoResults) => void) {
    this.dom = dom;
    this.onFinish = onFinish;
    this.setPose('idle');
  }

  private songTime(): number {
    return this.audio!.currentTime - this.G.started;
  }

  private speed(): number {
    const p = Math.min(1, this.songTime() / RUN_LEN);
    return SPEED_0 + (SPEED_1 - SPEED_0) * p;
  }

  /* ---------------- the dancer ---------------- */

  private setPose(pose: Pose): void {
    this.dom.dancer.innerHTML = dancer({ pose, w: 150 });
  }

  /** Strike a pose, then fall back to the running stance. */
  private flash(pose: Pose, hold = 340): void {
    this.setPose(pose);
    clearTimeout(this.poseTimer);
    this.poseTimer = window.setTimeout(() => this.setPose('idle'), hold);
  }

  /* ---------------- input ---------------- */

  swipe(dir: Dir): void {
    if (!this.G.running || !this.audio) return;
    const audio = this.audio;
    if (audio.ctx.state !== 'running') audio.resume();
    const G = this.G;

    /* the demon she is actually facing: nearest live one inside the strike
       window. A matching one always wins, so a crowd never blocks a good read. */
    let match: Demon | null = null;
    let any: Demon | null = null;
    let bd = 1e9;
    for (const d of this.demons) {
      if (d.dead) continue;
      const gap = Math.abs(d.x - G.x);
      if (gap > STRIKE) continue;
      if (!any || gap < bd) any = d;
      if (d.kind.dir === dir && gap < bd) {
        match = d;
        bd = gap;
      }
    }

    this.flash(dir);

    if (match) {
      this.defeat(match);
    } else if (any) {
      /* wrong move — the demon is still coming, which is punishment enough */
      G.combo = 0;
      audio.pling(audio.currentTime, 150, 0.12);
      this.popup(G.x, GROUND_Y - 150, 'NOPE', '#C9B6D8');
    } else {
      /* dancing on an empty street is never wrong */
      audio.pling(audio.currentTime, PENTA[G.pentaIdx++ % PENTA.length], 0.18);
    }
  }

  private defeat(d: Demon): void {
    const audio = this.audio!;
    const G = this.G;
    d.dead = true;
    G.combo++;
    G.best = Math.max(G.best, G.combo);
    G.defeated++;
    G.score += Math.round(150 * (1 + Math.min(G.combo, 50) / 25));
    G.x = Math.min(MAX_X, G.x + GAIN);

    audio.pling(audio.currentTime, G.combo % 4 === 0 ? N.E5 : N.Cs5, 0.24);
    this.popup(d.x, GROUND_Y - 170, d.kind.move, '#FFE27A');
    this.sparks(d.x, GROUND_Y - 70, d.kind.color);

    /* bright, converted, and blown off the screen */
    const el = d.el;
    el.querySelector('.d-badge')?.remove();
    const art = el.querySelector('.d-art') as HTMLDivElement | null;
    if (art) art.innerHTML = demonSvg(d.kind, false, 108);
    el.style.transition = 'transform .45s ease-out, opacity .45s';
    requestAnimationFrame(() => {
      el.style.transform = `translate3d(${d.x - 54 + 70}px, ${GROUND_Y - 131 - 90}px, 0)
        rotate(34deg) scale(1.25)`;
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 470);
  }

  private hitBy(d: Demon): void {
    const audio = this.audio!;
    const G = this.G;
    d.dead = true;
    G.missed++;
    G.combo = 0;
    G.x -= LOSS;
    audio.thud(audio.currentTime);
    this.flash('hurt', 420);
    this.popup(G.x, GROUND_Y - 160, 'OOF!', '#FF9AD1');
    const el = d.el;
    el.style.transition = 'transform .3s, opacity .3s';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 320);
  }

  /* ---------------- feedback ---------------- */

  private popup(x: number, y: number, txt: string, col: string): void {
    const p = document.createElement('div');
    p.className = 'd-pop disp';
    p.textContent = txt;
    p.style.cssText = `left:${x}px;top:${y}px;color:${col}`;
    this.dom.field.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }

  private sparks(x: number, y: number, col: string): void {
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('div');
      s.className = 'd-spark';
      const a = Math.random() * Math.PI * 2;
      const r = 28 + Math.random() * 44;
      s.style.cssText = `left:${x}px;top:${y}px;background:${col};
        --dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 18}px`;
      this.dom.field.appendChild(s);
      setTimeout(() => s.remove(), 620);
    }
  }

  private banner(txt: string, col: string): void {
    const el = this.dom.banner;
    el.textContent = txt;
    el.style.color = col;
    el.classList.remove('go');
    void el.offsetWidth;
    el.classList.add('go');
  }

  /* ---------------- spawning ---------------- */

  private spawn(kind: DemonKind): void {
    const el = document.createElement('div');
    el.className = 'd-demon';
    el.innerHTML =
      `<div class="d-badge">${chevron(kind.dir, kind.color)}</div>` +
      `<div class="d-art">${demonSvg(kind, true, 108, Math.random() * 12 - 6)}</div>`;
    el.style.transform = `translate3d(${SPAWN_X - 54}px, ${GROUND_Y - 131}px, 0)`;
    el.style.animationDelay = `${-Math.random().toFixed(2)}s`;
    this.dom.field.appendChild(el);
    this.demons.push({ kind, x: SPAWN_X, el, dead: false });
  }

  /* ---------------- loop ---------------- */

  private frame = (): void => {
    if (this.disposed || !this.G.running) return;
    this.rafId = requestAnimationFrame(this.frame);
    const audio = this.audio!;
    const G = this.G;
    const now = this.songTime();
    const dt = Math.min(0.05, audio.currentTime - G.last);
    G.last = audio.currentTime;

    /* keep the groove a bar ahead of the playhead */
    while (G.started + G.nextBar * BAR < audio.currentTime + BAR) {
      scheduleBar(audio, G.nextBar, G.started + G.nextBar * BAR);
      G.nextBar++;
    }

    /* stage progression */
    let stage = 0;
    while (stage + 1 < STAGES.length && now >= STAGES[stage + 1].t) stage++;
    if (stage !== G.stage) {
      G.stage = stage;
      const b = STAGES[stage].banner;
      if (b) this.banner(b, '#FFE27A');
    }
    const S = STAGES[stage];

    /* spawn on beat boundaries, so every demon arrives on the music */
    const beat = now / SPB;
    while (beat > G.nextSpawnBeat && now < RUN_LEN - 4) {
      this.spawn(DEMONS[S.dirs[Math.floor(Math.random() * S.dirs.length)]]);
      G.nextSpawnBeat += S.gap;
    }

    /* the world moves, and takes her with it */
    const speed = this.speed();
    G.scroll += speed * dt;
    G.x -= (PUSH_0 + (PUSH_1 - PUSH_0) * Math.min(1, now / RUN_LEN)) * dt;

    for (let i = 0; i < this.dom.layers.length; i++) {
      const off = -((G.scroll * LAYER_RATE[i]) % LAYER_TILE[i]);
      this.dom.layers[i].style.transform = `translate3d(${off.toFixed(1)}px,0,0)`;
    }

    /* demons */
    for (const d of this.demons) {
      if (d.dead) continue;
      d.x -= speed * dt;
      if (d.x < G.x - 34) {
        this.hitBy(d);
        continue;
      }
      d.el.style.transform = `translate3d(${d.x - 54}px, ${GROUND_Y - 131}px, 0)`;
    }
    if (this.demons.length > 24) this.demons = this.demons.filter((d) => !d.dead);

    /* the dancer */
    this.dom.dancer.style.transform = `translate3d(${G.x - 75}px, ${GROUND_Y - 172}px, 0)`;

    /* the mix rewards a streak — same idea as game 1's power meters */
    const k = audio.currentTime;
    const heat = Math.min(1, G.combo / 10);
    audio.gLead.gain.setTargetAtTime(heat * 0.5, k, 0.15);
    audio.gChord.gain.setTargetAtTime(0.18 + heat * 0.34, k, 0.15);

    /* HUD */
    this.dom.meter.style.width = Math.min(100, (now / RUN_LEN) * 100) + '%';
    this.dom.score.textContent = G.score.toLocaleString();
    this.dom.combo.style.opacity = G.combo >= 3 ? '1' : '0';
    this.dom.combo.textContent = G.combo >= 3 ? G.combo + ' COMBO' : '';
    const danger = Math.max(0, 1 - (G.x - EDGE_X) / 90);
    this.dom.danger.style.opacity = danger.toFixed(2);

    if (G.x < EDGE_X) this.finish(false);
    else if (now > RUN_LEN) this.finish(true);
  };

  /* ---------------- lifecycle ---------------- */

  start(): void {
    if (!this.audio) this.audio = new AudioEngine();
    const audio = this.audio;
    audio.unlock();
    audio.resume();

    this.dom.field.innerHTML = '';
    this.demons = [];
    this.G = newState();
    this.setPose('idle');
    this.dom.danger.style.opacity = '0';

    audio.gDrum.gain.cancelScheduledValues(audio.currentTime);
    audio.gDrum.gain.value = 0.9;
    audio.gBass.gain.cancelScheduledValues(audio.currentTime);
    audio.gBass.gain.value = 0.55;
    [audio.gLead, audio.gChord].forEach((g) => {
      g.gain.cancelScheduledValues(audio.currentTime);
      g.gain.value = 0.18;
    });

    this.G.started = audio.currentTime + 0.35;
    this.G.last = audio.currentTime;
    this.G.running = true;
    this.banner('DEMON DISCO', '#FFE27A');
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this.frame);
  }

  private finish(survived: boolean): void {
    const audio = this.audio!;
    const G = this.G;
    G.running = false;
    [audio.gLead, audio.gBass, audio.gChord, audio.gDrum].forEach((g) =>
      g.gain.setTargetAtTime(0, audio.currentTime, 0.4),
    );
    const total = G.defeated + G.missed;
    const acc = total > 0 ? G.defeated / total : 0;
    let stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.45 ? 1 : 0;
    if (!survived) stars = Math.min(stars, 1);
    this.onFinish({
      stars,
      score: G.score,
      defeated: G.defeated,
      bestCombo: G.best,
      distance: Math.round(G.scroll / PX_PER_M),
      survived,
    });
  }

  /**
   * Quits the run early. Same teardown as finish() — loop halted, every layer
   * faded out — but no results, because the player chose to walk away rather
   * than run the street to its end.
   */
  stop(): void {
    if (!this.G.running) return;
    this.G.running = false;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.poseTimer);
    this.setPose('idle');
    const audio = this.audio;
    if (audio) {
      [audio.gLead, audio.gBass, audio.gChord, audio.gDrum].forEach((g) =>
        g.gain.setTargetAtTime(0, audio.currentTime, 0.25),
      );
    }
    this.dom.danger.style.opacity = '0';
  }

  resumeAudio(): void {
    this.audio?.resume();
  }

  dispose(): void {
    this.disposed = true;
    clearTimeout(this.poseTimer);
    cancelAnimationFrame(this.rafId);
  }
}
