import { useEffect, type RefObject } from 'react';

export const STAGE_W = 400;
export const STAGE_H = 711;

/** Scales a fixed portrait stage to fill any screen, matching the original prototype's `fit()`. */
export function useStageFit(
  stageRef: RefObject<HTMLDivElement | null>,
  w: number = STAGE_W,
  h: number = STAGE_H,
): void {
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    function fit() {
      const s = Math.min(window.innerWidth / w, window.innerHeight / h);
      el!.style.transform = `scale(${s}) translate(${(window.innerWidth / s - w) / 2}px,${
        (window.innerHeight / s - h) / 2
      }px)`;
    }

    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [stageRef, w, h]);
}
