import type Lenis from "lenis";

/** The page's Lenis instance, when smooth scrolling is on (null under reduced motion). */
let lenis: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  lenis = l;
}

/** Scroll to an absolute y. Smooth and slow when Lenis is running, instant otherwise. */
export function scrollToY(y: number, duration = 1.2) {
  if (lenis) {
    lenis.scrollTo(y, { duration, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  } else {
    window.scrollTo(0, y);
  }
}
