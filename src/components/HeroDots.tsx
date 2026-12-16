import type { CSSProperties } from "react";

/**
 * Ambient hero dots. Each dot drifts on its own slow CSS loop; two pairs are
 * placed close enough that their opposite drifts bring them together and apart
 * again. Pure CSS transforms and opacity, so nothing runs on the main thread
 * and `prefers-reduced-motion` stops it with the global rule in styles.css.
 */
const DOTS = [
  { x: 8, y: 24, size: 3, duration: 27, delay: -4, drift: 16 },
  { x: 21, y: 68, size: 2, duration: 33, delay: -11, drift: -14 },
  { x: 38, y: 16, size: 2, duration: 29, delay: -7, drift: 12 },
  { x: 52, y: 78, size: 3, duration: 31, delay: -2, drift: -18 },
  { x: 63, y: 31, size: 2, duration: 25, delay: -9, drift: 14 },
  { x: 66, y: 34, size: 2, duration: 25, delay: -9, drift: -14 },
  { x: 78, y: 62, size: 3, duration: 35, delay: -15, drift: 15 },
  { x: 88, y: 22, size: 2, duration: 30, delay: -6, drift: -12 },
  { x: 94, y: 74, size: 2, duration: 28, delay: -13, drift: 10 },
];

export function HeroDots() {
  return (
    <div aria-hidden="true" className="hero-dots">
      {DOTS.map((dot, index) => (
        <span
          className="hero-dot"
          key={index}
          style={
            {
              "--x": `${dot.x}%`,
              "--y": `${dot.y}%`,
              "--size": `${dot.size}px`,
              "--duration": `${dot.duration}s`,
              "--delay": `${dot.delay}s`,
              "--drift": `${dot.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
