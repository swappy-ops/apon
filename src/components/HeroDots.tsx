import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Ambient hero dots, one per saree in the catalogue: each dot carries that
 * saree's body colour and wanders the hero on its own heading, so no two
 * colours follow the same path or speed. A little random steering each frame
 * keeps the motion free-flowing — a snowglobe rather than a fixed loop — and
 * the dots bounce softly off the hero edges. Opacity twinkles on its own
 * rhythm. `prefers-reduced-motion` leaves every dot at its resting position.
 *
 * The darkest saree colours are lifted a step so they still read against the
 * indigo hero; the rest are the exact body colours used by the swatch dots.
 */
const DOTS = [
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

const MARGIN = 14;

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
      return {
        el,
        baseX: (dot.x / 100) * width,
        baseY: (dot.y / 100) * height,
        dx: 0,
        dy: 0,
        angle: Math.random() * Math.PI * 2,
        speed: dot.speed,
        turn: 0.9 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.5 + Math.random() * 1.3,
      };
    }).filter((dot) => dot.el);

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now / 1000;

      for (const dot of dots) {
        // Free-flowing wander: the heading turns a little every frame, so the
        // path curves instead of repeating a fixed line.
        dot.angle += (Math.random() - 0.5) * dot.turn * dt * 2;
        dot.dx += Math.cos(dot.angle) * dot.speed * dt;
        dot.dy += Math.sin(dot.angle) * dot.speed * dt;

        // Soft bounce off the hero edges, with a touch of randomness.
        const minX = MARGIN - dot.baseX;
        const maxX = width - MARGIN - dot.baseX;
        const minY = MARGIN - dot.baseY;
        const maxY = height - MARGIN - dot.baseY;
        if (dot.dx < minX) { dot.dx = minX; dot.angle = Math.PI - dot.angle + (Math.random() - 0.5) * 0.5; }
        if (dot.dx > maxX) { dot.dx = maxX; dot.angle = Math.PI - dot.angle + (Math.random() - 0.5) * 0.5; }
        if (dot.dy < minY) { dot.dy = minY; dot.angle = -dot.angle + (Math.random() - 0.5) * 0.5; }
        if (dot.dy > maxY) { dot.dy = maxY; dot.angle = -dot.angle + (Math.random() - 0.5) * 0.5; }

        const opacity = 0.5 + 0.28 * Math.sin(t * dot.twinkle + dot.phase);
        dot.el!.style.transform = `translate3d(${dot.dx.toFixed(2)}px, ${dot.dy.toFixed(2)}px, 0)`;
        dot.el!.style.opacity = opacity.toFixed(3);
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
      dots.forEach((dot, index) => {
        dot.baseX = (DOTS[index].x / 100) * width;
        dot.baseY = (DOTS[index].y / 100) * height;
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
