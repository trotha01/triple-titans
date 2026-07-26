import { useEffect, type RefObject } from 'react';

const STAGE_W = 400;
const STAGE_H = 711;

/** Scales the fixed 400x711 stage to fill any screen, matching the original prototype's `fit()`. */
export function useStageFit(stageRef: RefObject<HTMLDivElement | null>): void {
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    function fit() {
      const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
      el!.style.transform = `scale(${s}) translate(${(window.innerWidth / s - STAGE_W) / 2}px,${
        (window.innerHeight / s - STAGE_H) / 2
      }px)`;
    }

    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [stageRef]);
}
