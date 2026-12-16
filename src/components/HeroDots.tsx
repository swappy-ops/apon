import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Hero snow globe. Three colour-coded depth layers float at different sizes,
 * opacities and speeds:
 *
 *   foreground  warm gold / soft peach   larger, brighter, a little faster
 *   midground   warm ivory / lavender    medium, tranquil
 *   background  soft cyan / periwinkle   tiny distant specks, ultra-slow
 *
 * Motion is smooth value noise, not a sine: every dot samples the noise field
 * at its own frequency and seed, so no two dots share a rhythm and none of
 * them traces a recognisable wave. A very slow orbital drift turns the whole
 * field around the hero centre, and each dot breathes on its own staggered
 * opacity cycle. `prefers-reduced-motion` leaves the field at rest.
 */
type LayerSpec = {
  colors: string[];
  sizeMin: number;
  sizeMax: number;
  opacity: number;
  glow: number;
  count: number;
  amp: number;
  breathe: [number, number];
};

const LAYERS: LayerSpec[] = [
  {
    colors: ["#F6D365", "#FDA085"],
    sizeMin: 2.5,
    sizeMax: 3.5,
    opacity: 0.8,
    glow: 9,
    count: 14,
    amp: 22,
    breathe: [0.5, 0.9],
  },
  {
    colors: ["#FFFFFF", "#D4C4FB"],
    sizeMin: 1.5,
    sizeMax: 2.2,
    opacity: 0.5,
    glow: 6,
    count: 26,
    amp: 16,
    breathe: [0.35, 0.7],
  },
  {
    colors: ["#8EC5FC", "#A1C4FD"],
    sizeMin: 0.8,
    sizeMax: 1.2,
    opacity: 0.3,
    glow: 3,
    count: 80,
    amp: 10,
    breathe: [0.2, 0.45],
  },
];

type Dot = {
  x: number;
  y: number;
  size: number;
  color: string;
  opacity: number;
  glow: number;
  amp: number;
  fx: number;
  fy: number;
  sx: number;
  sy: number;
  breathe: number;
  phase: number;
};

/** Deterministic spread so the field looks the same on every load. */
function buildDots(): Dot[] {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const dots: Dot[] = [];
  for (const layer of LAYERS) {
    for (let i = 0; i < layer.count; i += 1) {
      dots.push({
        x: 3 + rand() * 94,
        y: 4 + rand() * 92,
        size: layer.sizeMin + rand() * (layer.sizeMax - layer.sizeMin),
        color: layer.colors[i % layer.colors.length],
        opacity: layer.opacity,
        glow: layer.glow,
        amp: layer.amp * (0.7 + rand() * 0.6),
        // Every dot gets its own noise frequency and seed: different rhythms,
        // so the field reads as polyrhythmic rather than one shared wave.
        fx: 0.035 + rand() * 0.09,
        fy: 0.04 + rand() * 0.11,
        sx: rand() * 1000,
        sy: rand() * 1000,
        breathe: layer.breathe[0] + rand() * (layer.breathe[1] - layer.breathe[0]),
        phase: rand() * Math.PI * 2,
      });
    }
  }
  return dots;
}

const DOTS = buildDots();

/** A very slow turn of the whole field around the hero centre. */
const GLOBAL_SWAY = 0.05;
const GLOBAL_SPEED = 0.05;

/** Smooth 1D value noise in [0, 1): no period, no visible sine. */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function noise1(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
}

export function HeroDots() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = wrap.clientWidth;
    let height = wrap.clientHeight;

    const dots = DOTS.map((dot, index) => {
      const el = dotRefs.current[index];
      if (!el) return null;
      const x = (dot.x / 100) * width;
      const y = (dot.y / 100) * height;
      // Switch from the percentage resting position to transform-driven motion
      // in the same frame, so nothing jumps.
      el.style.left = "0";
      el.style.top = "0";
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      return { el, x0: x, y0: y, ...dot };
    }).filter((dot) => dot !== null);

    let raf = 0;

    const tick = (now: number) => {
      const t = now / 1000;
      const cx = width / 2;
      const cy = height / 2;
      const theta = GLOBAL_SWAY * Math.sin(t * GLOBAL_SPEED);
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      for (const dot of dots) {
        // Global orbital drift: the resting position turns slowly around the
        // centre of the hero, so the whole field feels suspended in a globe.
        const rx = dot.x0 - cx;
        const ry = dot.y0 - cy;
        let x = cx + rx * cos - ry * sin;
        let y = cy + rx * sin + ry * cos;

        // Two octaves of value noise per axis, sampled at this dot's own
        // frequency and seed. The sum is smooth but never repeats, and no two
        // dots share a rhythm.
        const nx = noise1(t * dot.fx + dot.sx) * 2 - 1;
        const ny = noise1(t * dot.fy + dot.sy) * 2 - 1;
        const nx2 = noise1(t * dot.fx * 2.7 + dot.sx * 1.9) * 2 - 1;
        const ny2 = noise1(t * dot.fy * 2.3 + dot.sy * 1.3) * 2 - 1;
        x += dot.amp * (0.72 * nx + 0.28 * nx2);
        y += dot.amp * (0.72 * ny + 0.28 * ny2);

        x = Math.min(width - 3, Math.max(3, x));
        y = Math.min(height - 3, Math.max(3, y));

        // Staggered breathing opacity.
        const opacity = dot.opacity * (0.75 + 0.25 * Math.sin(t * dot.breathe + dot.phase));

        dot.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        dot.el.style.opacity = opacity.toFixed(3);
      }

      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf) return;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onResize = () => {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
    };

    // Only animate while the hero is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    observer.observe(wrap);

    window.addEventListener("resize", onResize);
    start();

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div aria-hidden="true" className="hero-dots" ref={wrapRef}>
      {DOTS.map((dot, index) => (
        <span
          className="hero-dot"
          key={index}
          ref={(el) => { dotRefs.current[index] = el; }}
          style={
            {
              "--size": `${dot.size.toFixed(2)}px`,
              "--dot-color": dot.color,
              "--glow": `${dot.glow}px`,
              left: `${dot.x}%`,
              top: `${dot.y}%`,
              opacity: dot.opacity,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
