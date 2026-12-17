import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/**
 * Original project artwork: a woven diamond medallion (warp and weft threads
 * crossing nested diamond outlines) used as an ambient accent in the hero.
 *
 * The nested layers counter-rotate on non-integer harmonic ratios — outer
 * square 1x (45s), second diamond 1.414x (√2, 31.8s, reversed), inner square
 * and crosshair 0.618x (golden ratio, 72.8s) with a ±3% breathing scale — so
 * the intersections keep shifting into fresh weave patterns.
 */
export function WeaveMedallion(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 400 400" {...props}>
      <g stroke="currentColor" strokeLinejoin="round">
        <g className="medallion-outer">
          <path d="M200 8 392 200 200 392 8 200Z" strokeWidth="1.5" />
        </g>
        <g className="medallion-mid">
          <path d="M200 56 344 200 200 344 56 200Z" />
        </g>
        <g className="medallion-inner-spin">
          <g className="medallion-inner-breathe">
            <path d="M200 104 296 200 200 296 104 200Z" />
            <path d="M200 152 248 200 200 248 152 200Z" />
            <g opacity="0.45" strokeLinecap="round">
              <path d="M56 200h288M88 168h224M88 232h224M120 136h160M120 264h160" />
              <path d="M200 56v288M168 88v224M232 88v224M136 120v160M264 120v160" />
            </g>
            <path d="M200 192l8 8-8 8-8-8Z" fill="currentColor" opacity="0.9" />
          </g>
        </g>
      </g>
    </svg>
  );
}
