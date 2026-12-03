import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function LoomIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M5 3v18M19 3v18M5 5h14M5 19h14M8 5v14m3-14v14m3-14v14m3-14v14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.35" />
      <path d="M5 9h14M5 14h14" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

export function ShuttleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M3 12c3.2-3.5 6.2-5.2 9-5.2s5.8 1.7 9 5.2c-3.2 3.5-6.2 5.2-9 5.2S6.2 15.5 3 12Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
      <path d="M5.2 12h13.6M8 9.5l8 5M8 14.5l8-5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function SpindleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M12 2.5c-1.6 3.2-3.3 5.6-3.3 8.1 0 2.3 1.1 3.7 3.3 4.3 2.2-.6 3.3-2 3.3-4.3 0-2.5-1.7-4.9-3.3-8.1Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.35" />
      <path d="M12 15v6.5M7 21.5h10M9 10.5h6M10 8.5h4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.35" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M12 2.5 14 9.8l7.5 2.2-7.5 2.1-2 7.4-2-7.4L2.5 12l7.5-2.2 2-7.3Z" fill="currentColor" />
    </svg>
  );
}
