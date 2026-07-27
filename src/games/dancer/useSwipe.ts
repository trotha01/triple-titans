import { useEffect, useRef, type RefObject } from 'react';
import type { Dir } from './demons';

/** How far a drag has to travel before it counts as a move, in screen pixels.
 *  Screen pixels, not stage units, so the stage scale can't change the feel. */
const THRESHOLD = 24;

const KEY_DIR: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

function resolve(dx: number, dy: number): Dir | null {
  if (Math.hypot(dx, dy) < THRESHOLD) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/**
 * Directional swipes on a surface, plus arrow/WASD keys for desktop.
 *
 * The move fires mid-drag, the instant the threshold is crossed, rather than
 * on release — waiting for the finger to lift makes every move feel late.
 * After firing, the gesture is locked until the finger comes back up so one
 * drag can never spam several moves.
 */
export function useSwipe(
  surfaceRef: RefObject<HTMLDivElement | null>,
  onSwipe: (dir: Dir) => void,
): void {
  const cb = useRef(onSwipe);
  useEffect(() => {
    cb.current = onSwipe;
  });

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;

    let ox = 0;
    let oy = 0;
    let tracking = false;
    let fired = false;

    const begin = (x: number, y: number) => {
      ox = x;
      oy = y;
      tracking = true;
      fired = false;
    };

    const move = (x: number, y: number) => {
      if (!tracking || fired) return;
      const dir = resolve(x - ox, y - oy);
      if (!dir) return;
      fired = true;
      cb.current(dir);
    };

    const end = () => {
      tracking = false;
    };

    /* --- touch --- */
    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      begin(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      move(t.clientX, t.clientY);
    };

    /* --- mouse / pen. Touch is handled above; without this guard iOS would
           deliver both and fire every move twice. --- */
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      begin(e.clientX, e.clientY);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      move(e.clientX, e.clientY);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      end();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const dir = KEY_DIR[e.key];
      if (dir && !e.repeat) cb.current(dir);
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [surfaceRef]);
}
