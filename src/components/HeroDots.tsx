import type { CSSProperties } from "react";

/**
 * Ambient hero dots, one per saree in the catalogue: each dot carries that
 * saree's body colour and drifts on its own CSS loop, so no two colours move
 * at the same speed. Two pairs sit close enough that their opposite drifts
 * bring them together and apart again. Pure CSS transforms and opacity, so
 * nothing runs on the main thread and `prefers-reduced-motion` stops it with
 * the global rule in styles.css.
 *
 * The darkest saree colours are lifted a step so they still read against the
 * indigo hero; the rest are the exact body colours used by the swatch dots.
 */
const DOTS = [
  { x: 6, y: 22, size: 4, duration: 0.07, delay: -4, drift: 16, color: "#A0788C" }, // Plain-ground Santipuri · plum
  { x: 14, y: 72, size: 3, duration: 0.11, delay: -11, drift: -14, color: "#C0276A" }, // Dure · magenta
  { x: 24, y: 38, size: 3, duration: 0.06, delay: -7, drift: 12, color: "#DED37A" }, // Bhomra par · pale yellow
  { x: 33, y: 82, size: 5, duration: 0.09, delay: -2, drift: -18, color: "#9CC46B" }, // Benki par · lime
  { x: 41, y: 14, size: 3, duration: 0.12, delay: -9, drift: 14, color: "#5B7BD8" }, // Nilambari · royal blue
  { x: 48, y: 58, size: 3, duration: 0.08, delay: -15, drift: -12, color: "#C24A55" }, // Ganga-Jamuna · deep red
  { x: 55, y: 28, size: 4, duration: 0.1, delay: -6, drift: 15, color: "#57ACD0" }, // Chandmala · sky blue
  { x: 61, y: 76, size: 3, duration: 0.075, delay: -13, drift: 10, color: "#CFB298" }, // Anshpar · beige
  { x: 68, y: 44, size: 3, duration: 0.055, delay: -3, drift: -16, color: "#E07A1F" }, // Apon Edit 09 · orange
  { x: 74, y: 18, size: 5, duration: 0.13, delay: -8, drift: 13, color: "#F0EBE2" }, // Apon Edit 10 · ivory
  { x: 80, y: 66, size: 3, duration: 0.065, delay: -12, drift: -11, color: "#8A8580" }, // Buti Field · grey
  { x: 86, y: 34, size: 3, duration: 0.115, delay: -5, drift: 17, color: "#4E6FD0" }, // Diamond Pallu · blue
  { x: 91, y: 80, size: 4, duration: 0.095, delay: -14, drift: -15, color: "#A06A6E" }, // Ikat Diamond · maroon
  { x: 95, y: 12, size: 3, duration: 0.14, delay: -1, drift: 12, color: "#6E6A66" }, // Square Grid · black
  { x: 58, y: 88, size: 3, duration: 0.06, delay: -10, drift: 14, color: "#A82A33" }, // Chevron · red
  { x: 44, y: 92, size: 4, duration: 0.105, delay: -16, drift: -13, color: "#EDE6D6" }, // Temple Border · ivory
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
              "--dot-color": dot.color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
