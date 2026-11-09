/**
 * Public layout: scroll-aware glass header, animated navigation indicator,
 * global scroll progress bar, mobile drawer, route transition wrapper, and footer.
 * The landing has no login of its own; every account action opens the dashboard app.
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, ArrowUpRight, HardHat, Menu, X } from "lucide-react";
import { FOOTER_COLUMNS } from "../utils/landingConfig";
import { sectorsList } from "../utils/sectorConfig";
import { app, newTab } from "../lib/links";
import { scrollToSection, scrollToY, startSmoothScroll } from "../lib/scroll";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Employee", href: "/for-employees" },
  { label: "Employer", href: "/for-employers" },
] as const;

const Logo: React.FC<{ onClick?: () => void; accent?: "blue" | "amber" }> = ({ onClick, accent = "blue" }) => (
  <Link
    to="/"
    onClick={onClick}
    className="group flex items-center gap-2.5 rounded-xl py-1 pr-1 focus-ring"
    aria-label="IndustriaLink home"
  >
    <span
      aria-hidden="true"
      className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border transition-all duration-300 group-hover:scale-105 ${
        accent === "amber"
          ? "border-amber-400/35 bg-amber-400/15 shadow-[0_0_18px_rgba(245,158,11,0.16)]"
          : "border-primary/35 bg-primary/15 shadow-[0_0_18px_rgba(37,99,235,0.18)]"
      }`}
    >
      <HardHat
        className={`h-[18px] w-[18px] transition-transform duration-300 group-hover:-rotate-6 ${
          accent === "amber" ? "text-amber-300" : "text-primary-light"
        }`}
      />
    </span>
    <span className="text-base font-extrabold tracking-[-0.015em] text-text-primary">
      Industria
      <span className={`transition-colors duration-300 ${accent === "amber" ? "text-amber-300" : "text-primary-light"}`}>
        Link
      </span>
    </span>
  </Link>
);

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onEmployer = location.pathname.startsWith("/for-employers");
  const drawerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 130, damping: 28, restDelta: 0.001 });

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* New page: close the drawer and scroll to top (or smoothly scroll to #hash if provided). */
  useEffect(() => {
    setMobileOpen(false);
    if (location.hash) {
      const timer = window.setTimeout(() => scrollToSection(location.hash, -100), 80);
      return () => window.clearTimeout(timer);
    }
    scrollToY(0, false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (drawerRef.current) drawerRef.current.inert = !mobileOpen;
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    if (!mobileOpen) return () => { document.body.style.overflow = ""; };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const isActivePath = (href: string) =>
    href === "/" ? location.pathname === "/" : location.pathname.startsWith(href);

  const primaryCta = onEmployer
    ? {
        label: "Post a job",
        href: app.employerSignUp(),
        className:
          "bg-accent text-[#15100a] shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:bg-amber-400",
      }
    : {
        label: "Get started",
        href: app.workerSignUp(),
        className:
          "bg-primary text-white shadow-[0_0_20px_rgba(37,99,235,0.28)] hover:bg-primary-hover",
      };

  return (
    <div className="flex min-h-screen flex-col bg-background text-text-primary selection:bg-primary/30 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[90] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-glow"
      >
        Skip to content
      </a>

      {/* Global Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        className={`fixed inset-x-0 top-0 z-[75] h-[2px] origin-left transition-colors duration-500 ${
          onEmployer
            ? "bg-gradient-to-r from-amber-500 via-accent to-amber-300"
            : "bg-gradient-to-r from-primary via-primary-light to-sky-400"
        }`}
        style={{ scaleX }}
      />

      <header
        className={`sticky top-0 z-40 select-none transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? "border-b border-white/[0.08] bg-[#0B0E14]/90 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo accent={onEmployer ? "amber" : "blue"} />

          <nav
            className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-[#0d1118]/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl md:flex"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map(({ label, href }) => {
              const active = isActivePath(href);
              return (
                <Link
                  key={href}
                  to={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-5 py-1.5 text-sm font-semibold transition-colors duration-200 focus-ring ${
                    active ? "text-white" : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="header-nav-pill"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className={`absolute inset-0 rounded-full border ${
                        onEmployer
                          ? "border-amber-400/30 bg-amber-400/[0.12] shadow-[0_2px_12px_rgba(245,158,11,0.18)]"
                          : "border-primary-light/30 bg-primary/[0.18] shadow-[0_2px_12px_rgba(37,99,235,0.22)]"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <a
              href={app.signIn(onEmployer ? "employer" : "worker")}
              {...newTab(app.signIn(onEmployer ? "employer" : "worker"))}
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-white/[0.05] hover:text-text-primary focus-ring"
            >
              Sign in
            </a>
            <a
              href={primaryCta.href}
              {...newTab(primaryCta.href)}
              className={`group inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-bold transition-all duration-200 active:scale-[0.98] focus-ring ${primaryCta.className}`}
            >
              <span>{primaryCta.label}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-text-secondary transition-colors hover:border-white/20 hover:text-text-primary focus-ring md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <nav
        ref={drawerRef}
        id="mobile-nav"
        aria-label="Mobile navigation"
        className={`fixed right-0 top-0 z-50 flex h-full w-[min(320px,90vw)] flex-col border-l border-white/10 bg-[#0D1017]/95 shadow-elevated backdrop-blur-2xl transition-transform duration-300 ease-out-expo md:hidden ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <Logo onClick={() => setMobileOpen(false)} accent={onEmployer ? "amber" : "blue"} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-text-secondary transition-colors hover:text-text-primary focus-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul role="list" className="flex flex-col gap-1 px-3 py-4">
          {NAV_LINKS.map(({ label, href }) => {
            const active = isActivePath(href);
            return (
              <li key={href}>
                <Link
                  to={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-12 items-center rounded-xl px-4 text-base font-semibold transition-all ${
                    active
                      ? onEmployer && href === "/for-employers"
                        ? "border border-amber-400/25 bg-amber-400/10 text-amber-300"
                        : "border border-primary/25 bg-primary/10 text-primary-light"
                      : "text-text-secondary hover:bg-white/[0.04] hover:text-text-primary"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mx-4 border-t border-white/[0.08]" />

        <div className="flex flex-col gap-2 px-4 py-4">
          <a
            href={app.workerSignUp()}
            {...newTab(app.workerSignUp())}
            className="flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-white transition-colors hover:bg-primary-hover"
          >
            I’m looking for work
          </a>
          <a
            href={app.employerSignUp()}
            {...newTab(app.employerSignUp())}
            className="flex h-12 items-center justify-center rounded-xl bg-accent text-base font-bold text-[#15100a] transition-colors hover:bg-amber-400"
          >
            I’m hiring
          </a>
          <a
            href={app.signIn(onEmployer ? "employer" : "worker")}
            {...newTab(app.signIn(onEmployer ? "employer" : "worker"))}
            className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-base font-semibold text-text-secondary transition-colors hover:text-white"
          >
            Sign in
          </a>
        </div>
      </nav>

      {/* Main Content with Subtle Page Transition */}
      <main id="main-content" className="flex-1">
        <motion.div
          key={location.pathname}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#06080C] pb-10 pt-16">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-px ${
            onEmployer
              ? "bg-gradient-to-r from-transparent via-amber-400/45 to-transparent"
              : "bg-gradient-to-r from-transparent via-primary-light/45 to-transparent"
          }`}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Quick Sector Jump Bar */}
          <div className="mb-12 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:px-6">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-white/70">
              Browse jobs by sector
            </span>
            <div className="flex flex-wrap gap-2">
              {sectorsList.map((s) => (
                <a
                  key={s.key}
                  href={app.jobs({ sector: s.key })}
                  {...newTab(app.jobs({ sector: s.key }))}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-text-secondary transition-all hover:border-white/25 hover:bg-white/[0.07] hover:text-white focus-ring"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Logo accent={onEmployer ? "amber" : "blue"} />
              <p className="mt-4 max-w-xs text-sm leading-6 text-text-secondary">
                Industrial jobs for skilled workers, and a simpler way for employers to hire them. Odisha, India and abroad.
              </p>
              <p className="mt-4 max-w-xs text-sm leading-6 text-text-secondary">
                Free for workers. We never ask for money to get you a job.
              </p>
            </div>
            {FOOTER_COLUMNS.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-white/75">{col.heading}</h3>
                <ul role="list" className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("/") ? (
                        <Link
                          to={link.href}
                          className="inline-flex items-center gap-1 rounded text-sm text-text-secondary transition-colors hover:text-white focus-ring"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          {...newTab(link.href)}
                          className="group inline-flex items-center gap-1 rounded text-sm text-text-secondary transition-colors hover:text-white focus-ring"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-70"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-14 flex flex-col gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">© {new Date().getFullYear()} IndustriaLink. All rights reserved.</p>
            <p className="text-xs text-text-muted">Odisha · India · Global</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
