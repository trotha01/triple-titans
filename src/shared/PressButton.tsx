import { useState, type CSSProperties, type ReactNode } from 'react';

interface PressButtonProps {
  className?: string;
  style?: CSSProperties;
  /** for buttons whose label is a bare glyph */
  label?: string;
  onPress: () => void;
  children: ReactNode;
}

/**
 * A button that visibly depresses on touch.
 *
 * iOS Safari does not apply `:active` styles to touch interactions unless the
 * element carries a touch listener, so relying on `.btn:active` alone leaves
 * buttons feeling dead on iPhone. This tracks the pressed state explicitly.
 *
 * Touch fires the action on touchend (with preventDefault to suppress the
 * synthetic click that would otherwise double-fire); mouse/pen go through the
 * pointer path.
 */
export function PressButton({ className = '', style, label, onPress, children }: PressButtonProps) {
  const [pressed, setPressed] = useState(false);

  return (
    <button
      className={`${className} ${pressed ? 'pressed' : ''}`}
      style={style}
      aria-label={label}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={(e) => {
        e.preventDefault();
        setPressed(false);
        /* Only fire if the finger came up on the button. Dragging off and
           releasing should cancel — which also means a swipe that merely
           started on a button (Demon Disco reads swipes anywhere on screen)
           never triggers it. */
        const t = e.changedTouches[0];
        if (t) {
          const r = e.currentTarget.getBoundingClientRect();
          if (t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) return;
        }
        onPress();
      }}
      onTouchCancel={() => setPressed(false)}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') return;
        setPressed(true);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === 'touch') return;
        setPressed(false);
        onPress();
      }}
      onPointerLeave={() => setPressed(false)}
    >
      {children}
    </button>
  );
}
