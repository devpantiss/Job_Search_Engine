/**
 * Smooth scrolling (Lenis) for all pages, with one helper to scroll in code.
 * Off for "reduce motion"; touch scrolling stays native.
 */
import Lenis from "lenis";

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => undefined;
  lenis = new Lenis({ duration: 1.05, smoothWheel: true, anchors: { offset: -112 } });
  let frame = 0;
  const raf = (time: number) => { lenis?.raf(time); frame = requestAnimationFrame(raf); };
  frame = requestAnimationFrame(raf);
  return () => { cancelAnimationFrame(frame); lenis?.destroy(); lenis = null; };
}

/** Scroll the page to a position. Use instead of window.scrollTo so Lenis stays in sync. */
export function scrollToY(top: number, smooth = true) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) lenis.scrollTo(top, { immediate: !smooth || reduce, force: true });
  else window.scrollTo({ top, behavior: smooth && !reduce ? "smooth" : "auto" });
}
