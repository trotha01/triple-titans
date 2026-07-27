import { useRef } from 'react';

interface CloudSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
}

const CLOUD_SPECS: CloudSpec[] = [
  { x: 40, y: 86, w: 120, h: 34, d: 26 },
  { x: 210, y: 52, w: 90, h: 26, d: 34 },
  { x: 120, y: 150, w: 70, h: 22, d: 41 },
  { x: 300, y: 116, w: 104, h: 30, d: 29 },
];

export function Clouds() {
  const delays = useRef(CLOUD_SPECS.map((c) => -c.d * Math.random()));

  return (
    <>
      {CLOUD_SPECS.map((c, i) => (
        <div
          key={i}
          className="cloud"
          style={{
            left: c.x,
            top: c.y,
            width: c.w,
            height: c.h,
            animation: `drift ${c.d}s linear infinite`,
            animationDelay: `${delays.current[i]}s`,
          }}
        />
      ))}
    </>
  );
}
