import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Hero snow globe. Three colour-coded depth layers float at different sizes,
 * opacities and speeds:
 *
 *   foreground  warm gold / soft peach   larger, brighter, a little faster
 *   midground   warm ivory / lavender    medium, tranquil
 *   background  soft cyan / periwinkle   tiny distant specks, ultra-slow
 *
 * Every dot is a singular entity on its own private circle: its own centre,
 * radius, angular speed, direction and phase. Nothing is shared between dots,
 * so they cannot drift into a group or pile up against an edge, and each one
 * traces a different circumference at a different tempo. Each dot also
 * breathes on its own staggered opacity cycle. `prefers-reduced-motion` leaves
 * the field at rest.
 */
type LayerSpec = {
  colors: string[];
  sizeMin: number;
  sizeMax: number;
  opacity: number;
  glow: number;
  count: number;
  radiusMin: number;
  radiusMax: number;
  speedMin: number;
  speedMax: number;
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
    radiusMin: 24,
    radiusMax: 64,
    speedMin: 0.12,
    speedMax: 0.3,
    breathe: [0.5, 0.9],
  },
  {
    colors: ["#FFFFFF", "#D4C4FB"],
    sizeMin: 1.5,
    sizeMax: 2.2,
    opacity: 0.5,
    glow: 6,
    count: 26,
    radiusMin: 16,
    radiusMax: 44,
    speedMin: 0.08,
    speedMax: 0.2,
    breathe: [0.35, 0.7],
  },
  {
    colors: ["#8EC5FC", "#A1C4FD"],
    sizeMin: 0.8,
    sizeMax: 1.2,
    opacity: 0.3,
    glow: 3,
    count: 80,
    radiusMin: 8,
    radiusMax: 24,
    speedMin: 0.05,
    speedMax: 0.14,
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
  radius: number;
  omega: number;
  dir: number;
  phase: number;
  breathe: number;
};

/** Deterministic spread so the field looks the same on every load. */
function buildDots(): Dot[] {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const dots: Dot[] = [];
  let index = 0;
  for (const layer of LAYERS) {
    for (let i = 0; i < layer.count; i += 1) {
      // Golden-ratio spacing keeps every dot's tempo distinct.
      const spread = (index * 0.61803398875) % 1;
      dots.push({
        x: 3 + rand() * 94,
        y: 4 + rand() * 92,
        size: layer.sizeMin + rand() * (layer.sizeMax - layer.sizeMin),
        color: layer.colors[i % layer.colors.length],
        opacity: layer.opacity,
        glow: layer.glow,
        radius: layer.radiusMin + rand() * (layer.radiusMax - layer.radiusMin),
        omega: layer.speedMin + spread * (layer.speedMax - layer.speedMin),
        dir: rand() < 0.5 ? -1 : 1,
        phase: rand() * Math.PI * 2,
        breathe: layer.breathe[0] + rand() * (layer.breathe[1] - layer.breathe[0]),
      });
      index += 1;
    }
  }
  return dots;
}

const DOTS = buildDots();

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
      // The orbit centre is clamped so the whole circle stays inside the hero.
      const ox = Math.min(width - dot.radius - 4, Math.max(dot.radius + 4, (dot.x / 100) * width));
      const oy = Math.min(height - dot.radius - 4, Math.max(dot.radius + 4, (dot.y / 100) * height));
      const x = ox + Math.cos(dot.phase) * dot.radius;
      const y = oy + Math.sin(dot.phase) * dot.radius;
      // Switch from the percentage resting position to transform-driven motion
      // in the same frame, so nothing jumps.
      el.style.left = "0";
      el.style.top = "0";
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      return { el, ox, oy, ...dot };
    }).filter((dot) => dot !== null);

    let raf = 0;

    const tick = (now: number) => {
      const t = now / 1000;

      for (const dot of dots) {
        // One private circle per dot: no shared force, no edge steering, so
        // dots can never herd together or collect on one side.
        const theta = dot.phase + t * dot.omega * dot.dir;
        const x = dot.ox + Math.cos(theta) * dot.radius;
        const y = dot.oy + Math.sin(theta) * dot.radius;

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
      dots.forEach((dot) => {
        dot.ox = Math.min(width - dot.radius - 4, Math.max(dot.radius + 4, dot.ox));
        dot.oy = Math.min(height - dot.radius - 4, Math.max(dot.radius + 4, dot.oy));
      });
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
