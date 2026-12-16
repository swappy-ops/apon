import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Ambient hero dots: a multicoloured snowglobe. Every saree in the catalogue
 * contributes its body colour, twice, and each dot follows a slowly turning
 * flow field rather than a fixed line — so paths curve, cross and never repeat.
 * Near an edge a dot is steered gently back inward instead of bouncing, which
 * is what made the earlier version look like a boomerang. Opacity twinkles on
 * its own rhythm. `prefers-reduced-motion` leaves every dot at rest.
 *
 * The darkest saree colours are lifted a step so they still read against the
 * indigo hero; the rest are the exact body colours used by the swatch dots.
 */
const PALETTE = [
  { x: 6, y: 22, size: 4, speed: 170, color: "#A0788C" }, // Plain-ground Santipuri · plum
  { x: 14, y: 72, size: 3, speed: 95, color: "#C0276A" }, // Dure · magenta
  { x: 24, y: 38, size: 3, speed: 150, color: "#DED37A" }, // Bhomra par · pale yellow
  { x: 33, y: 82, size: 5, speed: 150, color: "#9CC46B" }, // Benki par · lime
  { x: 41, y: 14, size: 3, speed: 90, color: "#5B7BD8" }, // Nilambari · royal blue
  { x: 48, y: 58, size: 3, speed: 110, color: "#C24A55" }, // Ganga-Jamuna · deep red
  { x: 55, y: 28, size: 4, speed: 110, color: "#57ACD0" }, // Chandmala · sky blue
  { x: 61, y: 76, size: 3, speed: 100, color: "#CFB298" }, // Anshpar · beige
  { x: 68, y: 44, size: 3, speed: 220, color: "#E07A1F" }, // Apon Edit 09 · orange
  { x: 74, y: 18, size: 5, speed: 75, color: "#F0EBE2" }, // Apon Edit 10 · ivory
  { x: 80, y: 66, size: 3, speed: 125, color: "#8A8580" }, // Buti Field · grey
  { x: 86, y: 34, size: 3, speed: 110, color: "#4E6FD0" }, // Diamond Pallu · blue
  { x: 91, y: 80, size: 4, speed: 115, color: "#A06A6E" }, // Ikat Diamond · maroon
  { x: 95, y: 12, size: 3, speed: 65, color: "#6E6A66" }, // Square Grid · black
  { x: 58, y: 88, size: 3, speed: 175, color: "#A82A33" }, // Chevron · red
  { x: 44, y: 92, size: 4, speed: 95, color: "#EDE6D6" }, // Temple Border · ivory
];

/** Two dots per colour, the second offset and a little slower, so the field
 *  reads as a snowglobe rather than one dot per hue. */
const DOTS = PALETTE.flatMap((dot) => [
  dot,
  {
    ...dot,
    x: (dot.x + 47) % 100,
    y: (dot.y + 53) % 100,
    size: dot.size > 3 ? 3 : 2,
    speed: Math.round(dot.speed * 0.8),
  },
]);

const EDGE = 120;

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
      return {
        el,
        x,
        y,
        angle: Math.random() * Math.PI * 2,
        speed: dot.speed,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.5 + Math.random() * 1.3,
      };
    }).filter((dot) => dot !== null);

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      for (const dot of dots) {
        // A slowly turning flow field: the target heading depends on where the
        // dot is and on time, so no two dots trace the same curve and none of
        // them loops back on a fixed line.
        const field =
          Math.sin(dot.x * 0.0032 + t * 0.33 + dot.phase) * 1.15 +
          Math.cos(dot.y * 0.0041 - t * 0.27 + dot.phase * 1.7) * 1.15;
        dot.angle += (field - dot.angle) * Math.min(1, dt * 1.8);

        // Soft edge steering: turn inward before reaching the border instead of
        // reflecting off it, so the motion never boomerangs.
        let vx = Math.cos(dot.angle);
        let vy = Math.sin(dot.angle);
        if (dot.x < EDGE) vx += (1 - dot.x / EDGE) * 1.8;
        if (dot.x > width - EDGE) vx -= (1 - (width - dot.x) / EDGE) * 1.8;
        if (dot.y < EDGE) vy += (1 - dot.y / EDGE) * 1.8;
        if (dot.y > height - EDGE) vy -= (1 - (height - dot.y) / EDGE) * 1.8;
        dot.angle = Math.atan2(vy, vx);

        dot.x += Math.cos(dot.angle) * dot.speed * dt;
        dot.y += Math.sin(dot.angle) * dot.speed * dt;
        dot.x = Math.min(width - 6, Math.max(6, dot.x));
        dot.y = Math.min(height - 6, Math.max(6, dot.y));

        const opacity = 0.5 + 0.28 * Math.sin(t * dot.twinkle + dot.phase);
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
      dots.forEach((dot) => {
        dot.x = Math.min(width - 6, Math.max(6, dot.x));
        dot.y = Math.min(height - 6, Math.max(6, dot.y));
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
              "--size": `${dot.size}px`,
              "--dot-color": dot.color,
              left: `${dot.x}%`,
              top: `${dot.y}%`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
