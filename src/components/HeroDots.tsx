import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Hero snow globe, DOM edition. Three depth layers, 120 particles total, in
 * the Shantipur palette: 70% ivory, 15% gold, 10% crimson, 5% cyan.
 *
 *   deep warp   60 tiny ivory specks, 18–24s cycles, 6–12px drift
 *   mid weft    42 medium particles, 12–16s cycles, opposing Lissajous
 *   shuttle     18 larger gold/crimson/cyan flecks, 7–11s brightness pulse
 *
 * Every particle is anchored to its own origin and moves on a bounded
 * Lissajous loop — no velocity, no wind, no attractor — so nothing migrates
 * across the hero or pools on one side. Foreground flecks that drift near the
 * medallion's outer vertices light a whisper-thin thread (opacity < 0.08).
 * `prefers-reduced-motion` leaves the field at rest.
 */
const IVORY = "#f7f5f0";
const GOLD = "#e6b85c";
const CRIMSON = "#d92662";
const CYAN = "#8cc5e3";

type LayerSpec = {
  count: number;
  sizeMin: number;
  sizeMax: number;
  opacityMin: number;
  opacityMax: number;
  cycleMin: number;
  cycleMax: number;
  driftMin: number;
  driftMax: number;
  glow: number;
  colors: string[];
};

const LAYERS: LayerSpec[] = [
  {
    count: 60,
    sizeMin: 0.8,
    sizeMax: 1.2,
    opacityMin: 0.15,
    opacityMax: 0.3,
    cycleMin: 18,
    cycleMax: 24,
    driftMin: 6,
    driftMax: 12,
    glow: 2,
    colors: Array(60).fill(IVORY),
  },
  {
    count: 42,
    sizeMin: 1.4,
    sizeMax: 2.0,
    opacityMin: 0.35,
    opacityMax: 0.55,
    cycleMin: 12,
    cycleMax: 16,
    driftMin: 10,
    driftMax: 18,
    glow: 4,
    colors: [...Array(24).fill(IVORY), ...Array(12).fill(GOLD), ...Array(6).fill(CRIMSON)],
  },
  {
    count: 18,
    sizeMin: 2.2,
    sizeMax: 3.4,
    opacityMin: 0.55,
    opacityMax: 0.8,
    cycleMin: 7,
    cycleMax: 11,
    driftMin: 14,
    driftMax: 26,
    glow: 8,
    colors: [...Array(6).fill(GOLD), ...Array(6).fill(CRIMSON), ...Array(6).fill(CYAN)],
  },
];

type Dot = {
  x: number;
  y: number;
  size: number;
  color: string;
  opacity: number;
  glow: number;
  driftX: number;
  driftY: number;
  freqX: number;
  freqY: number;
  phaseX: number;
  phaseY: number;
  pulse: number;
  pulsePhase: number;
  shuttle: boolean;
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
      const cycleX = layer.cycleMin + rand() * (layer.cycleMax - layer.cycleMin);
      // A slightly different vertical cycle makes each path a Lissajous curve
      // rather than a circle; the random sign gives opposing directions.
      const cycleY = cycleX * (0.82 + rand() * 0.36);
      dots.push({
        x: ((i + rand()) / layer.count) * 100,
        y: rand() * 100,
        size: layer.sizeMin + rand() * (layer.sizeMax - layer.sizeMin),
        color: layer.colors[i],
        opacity: layer.opacityMin + rand() * (layer.opacityMax - layer.opacityMin),
        glow: layer.glow,
        driftX: layer.driftMin + rand() * (layer.driftMax - layer.driftMin),
        driftY: layer.driftMin + rand() * (layer.driftMax - layer.driftMin),
        freqX: (Math.PI * 2) / cycleX,
        freqY: ((Math.PI * 2) / cycleY) * (rand() < 0.5 ? -1 : 1),
        phaseX: rand() * Math.PI * 2,
        phaseY: rand() * Math.PI * 2,
        pulse: (Math.PI * 2) / (layer.cycleMin + rand() * (layer.cycleMax - layer.cycleMin)),
        pulsePhase: rand() * Math.PI * 2,
        shuttle: layer.count === 18,
      });
    }
  }
  return dots;
}

const DOTS = buildDots();
const SHUTTLE_COUNT = DOTS.filter((dot) => dot.shuttle).length;
const THREAD_RANGE = 60;

export function HeroDots() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const threadRefs = useRef<(SVGLineElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = wrap.clientWidth;
    let height = wrap.clientHeight;

    const dots = DOTS.map((dot, index) => {
      const el = dotRefs.current[index];
      if (!el) return null;
      // Anchor each particle to an origin spread evenly across the width, then
      // inset it so the whole Lissajous loop stays inside the hero.
      const originX = Math.min(
        width - dot.driftX - 4,
        Math.max(dot.driftX + 4, (dot.x / 100) * width),
      );
      const originY = Math.min(
        height - dot.driftY - 4,
        Math.max(dot.driftY + 4, (dot.y / 100) * height),
      );
      const x = originX + Math.sin(dot.phaseX) * dot.driftX;
      const y = originY + Math.cos(dot.phaseY) * dot.driftY;
      // Switch from the percentage resting position to transform-driven motion
      // in the same frame, so nothing jumps.
      el.style.left = "0";
      el.style.top = "0";
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      return { el, originX, originY, ...dot };
    }).filter((dot) => dot !== null);

    const shuttle = dots.filter((dot) => dot.shuttle);
    const medallion = document.querySelector<HTMLElement>(".hero-medallion-wrap");
    const heroRect = wrap.getBoundingClientRect();

    let raf = 0;

    const tick = (now: number) => {
      const t = now / 1000;

      for (const dot of dots) {
        // Bounded harmonic loop around a fixed origin: no velocity, no bias.
        const x = dot.originX + Math.sin(t * dot.freqX + dot.phaseX) * dot.driftX;
        const y = dot.originY + Math.cos(t * dot.freqY + dot.phaseY) * dot.driftY;
        const opacity = dot.opacity * (0.75 + 0.25 * Math.sin(t * dot.pulse + dot.pulsePhase));

        dot.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        dot.el.style.opacity = opacity.toFixed(3);
      }

      // Whisper-thin threads from foreground flecks to the nearest outer vertex.
      if (medallion) {
        const rect = medallion.getBoundingClientRect();
        const mcx = rect.left - heroRect.left + rect.width / 2;
        const mcy = rect.top - heroRect.top + rect.height / 2;
        const size = rect.width;
        const rot = (t / 45) * Math.PI * 2;
        const breathe = 1 + 0.02 * (1 - Math.cos((t / 8) * Math.PI * 2));
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        const vertices = [[200, 8], [392, 200], [200, 392], [8, 200]].map(([vx, vy]) => {
          const dx = ((vx - 200) / 400) * size * breathe;
          const dy = ((vy - 200) / 400) * size * breathe;
          return [mcx + dx * cos - dy * sin, mcy + dx * sin + dy * cos];
        });

        shuttle.forEach((dot, index) => {
          const line = threadRefs.current[index];
          if (!line) return;
          const x = dot.originX + Math.sin(t * dot.freqX + dot.phaseX) * dot.driftX;
          const y = dot.originY + Math.cos(t * dot.freqY + dot.phaseY) * dot.driftY;
          let best = THREAD_RANGE;
          let target: number[] | null = null;
          for (const vertex of vertices) {
            const dist = Math.hypot(vertex[0] - x, vertex[1] - y);
            if (dist < best) {
              best = dist;
              target = vertex;
            }
          }
          if (target) {
            line.setAttribute("x1", x.toFixed(1));
            line.setAttribute("y1", y.toFixed(1));
            line.setAttribute("x2", target[0].toFixed(1));
            line.setAttribute("y2", target[1].toFixed(1));
            line.setAttribute("stroke-opacity", (0.08 * (1 - best / THREAD_RANGE)).toFixed(3));
          } else {
            line.setAttribute("stroke-opacity", "0");
          }
        });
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
        dot.originX = Math.min(width - dot.driftX - 4, Math.max(dot.driftX + 4, dot.originX));
        dot.originY = Math.min(height - dot.driftY - 4, Math.max(dot.driftY + 4, dot.originY));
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
      <svg className="hero-threads">
        {Array.from({ length: SHUTTLE_COUNT }, (_, index) => (
          <line
            key={index}
            ref={(el) => { threadRefs.current[index] = el; }}
            strokeOpacity="0"
          />
        ))}
      </svg>
    </div>
  );
}
