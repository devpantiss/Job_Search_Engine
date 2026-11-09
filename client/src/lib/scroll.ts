/**
 * Smooth scrolling (Lenis) for all pages, with helpers to scroll to positions or section IDs.
 * Automatically disabled when "prefers-reduced-motion: reduce" is active; touch scrolling stays native.
 */
import Lenis from "lenis";

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => undefined;
  lenis = new Lenis({
    duration: 1.08,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    anchors: { offset: -112 },
  });
  let frame = 0;
  const raf = (time: number) => {
    lenis?.raf(time);
    frame = requestAnimationFrame(raf);
  };
  frame = requestAnimationFrame(raf);
  return () => {
    cancelAnimationFrame(frame);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scroll the page to a vertical Y position. Use instead of window.scrollTo so Lenis stays in sync. */
export function scrollToY(top: number, smooth = true) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) {
    lenis.scrollTo(top, { immediate: !smooth || reduce, force: true });
  } else {
    window.scrollTo({ top, behavior: smooth && !reduce ? "smooth" : "auto" });
  }
}

/** Smoothly scroll to a DOM element or section ID with header offset compensation. */
export function scrollToSection(idOrElement: string | HTMLElement, offset = -108) {
  const target =
    typeof idOrElement === "string"
      ? document.getElementById(idOrElement.replace(/^#/, ""))
      : idOrElement;
  if (!target) return;
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY + offset);
  scrollToY(top, true);
}
