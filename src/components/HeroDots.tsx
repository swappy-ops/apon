import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Hero snow globe. Three colour-coded depth layers float at different sizes,
 * opacities and speeds:
 *
 *   foreground  warm gold / soft peach   larger, brighter, a little faster
 *   midground   warm ivory / lavender    medium, tranquil
 *   background  soft cyan / periwinkle   tiny distant specks, ultra-slow
 *
 * Motion is a damped random walk: each dot's velocity is nudged by its own
 * smooth noise stream, so it never stops at a lattice point, never repeats a
 * wave, and never shares a rhythm with another dot. A gentle tangential swirl
 * turns the field around the hero centre, soft edge steering keeps every dot
 * inside, and each dot breathes on its own staggered opacity cycle.
 * `prefers-reduced-motion` leaves the field at rest.
 */
type LayerSpec = {
  colors: string[];
  sizeMin: number;
  sizeMax: number;
  opacity: number;
  glow: number;
  count: number;
  maxSpeed: number;
  accel: number;
  swirl: number;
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
    maxSpeed: 26,
    accel: 22,
    swirl: 3,
    breathe: [0.5, 0.9],
  },
  {
    colors: ["#FFFFFF", "#D4C4FB"],
    sizeMin: 1.5,
    sizeMax: 2.2,
    opacity: 0.5,
    glow: 6,
    count: 26,
    maxSpeed: 16,
    accel: 14,
    swirl: 2,
    breathe: [0.35, 0.7],
  },
  {
    colors: ["#8EC5FC", "#A1C4FD"],
    sizeMin: 0.8,
    sizeMax: 1.2,
    opacity: 0.3,
    glow: 3,
    count: 80,
    maxSpeed: 9,
    accel: 8,
    swirl: 1.2,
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
  maxSpeed: number;
  accel: number;
  swirl: number;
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
        maxSpeed: layer.maxSpeed * (0.75 + rand() * 0.5),
        accel: layer.accel * (0.75 + rand() * 0.5),
        swirl: layer.swirl * (0.6 + rand() * 0.8),
        // Every dot gets its own noise frequency and seed: different rhythms,
        // so the field reads as polyrhythmic rather than one shared wave.
        fx: 0.05 + rand() * 0.12,
        fy: 0.06 + rand() * 0.14,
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

const EDGE = 110;
const DAMPING = 0.8;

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
      const angle = Math.random() * Math.PI * 2;
      const speed = dot.maxSpeed * 0.4;
      // Switch from the percentage resting position to transform-driven motion
      // in the same frame, so nothing jumps.
      el.style.left = "0";
      el.style.top = "0";
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      return {
        ...dot,
        el,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      };
    }).filter((dot) => dot !== null);

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;
      const cx = width / 2;
      const cy = height / 2;
      const damp = Math.exp(-DAMPING * dt);

      for (const dot of dots) {
        // Smooth random steering: the velocity is nudged by this dot's own
        // noise stream, so the path curves continuously instead of stepping
        // between fixed cells.
        dot.vx += (noise1(t * dot.fx + dot.sx) * 2 - 1) * dot.accel * dt;
        dot.vy += (noise1(t * dot.fy + dot.sy) * 2 - 1) * dot.accel * dt;

        // Gentle tangential swirl around the hero centre.
        const rx = dot.x - cx;
        const ry = dot.y - cy;
        const dist = Math.hypot(rx, ry) || 1;
        dot.vx += (-ry / dist) * dot.swirl * dt;
        dot.vy += (rx / dist) * dot.swirl * dt;

        // Soft edge steering: turn inward before reaching the border.
        if (dot.x < EDGE) dot.vx += (1 - dot.x / EDGE) * dot.accel * 1.6 * dt;
        if (dot.x > width - EDGE) dot.vx -= (1 - (width - dot.x) / EDGE) * dot.accel * 1.6 * dt;
        if (dot.y < EDGE) dot.vy += (1 - dot.y / EDGE) * dot.accel * 1.6 * dt;
        if (dot.y > height - EDGE) dot.vy -= (1 - (height - dot.y) / EDGE) * dot.accel * 1.6 * dt;

        // Damping and a speed cap keep the drift calm.
        dot.vx *= damp;
        dot.vy *= damp;
        const speed = Math.hypot(dot.vx, dot.vy);
        if (speed > dot.maxSpeed) {
          dot.vx *= dot.maxSpeed / speed;
          dot.vy *= dot.maxSpeed / speed;
        }

        dot.x += dot.vx * dt;
        dot.y += dot.vy * dt;
        dot.x = Math.min(width - 3, Math.max(3, dot.x));
        dot.y = Math.min(height - 3, Math.max(3, dot.y));

        // Staggered breathing opacity.
        const opacity = dot.opacity * (0.75 + 0.25 * Math.sin(t * dot.breathe + dot.phase));

        dot.el.style.transform = `translate3d(${dot.x.toFixed(2)}px, ${dot.y.toFixed(2)}px, 0)`;
        dot.el.style.opacity = opacity.toFixed(3);
      }

      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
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
