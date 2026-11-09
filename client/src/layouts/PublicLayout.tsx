/**
 * Public layout: scroll-aware header, mobile drawer and footer.
 * The landing has no login of its own; every account action opens the dashboard app.
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, HardHat, Menu, X } from "lucide-react";
import { FOOTER_COLUMNS } from "../utils/landingConfig";
import { app, newTab } from "../lib/links";
import { scrollToY, startSmoothScroll } from "../lib/scroll";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Employee", href: "/for-employees" },
  { label: "Employer", href: "/for-employers" },
];

const Logo: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <Link to="/" onClick={onClick} className="flex items-center gap-2.5 rounded-lg focus-ring" aria-label="IndustriaLink home">
    <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/25 bg-primary/15">
      <HardHat className="h-[18px] w-[18px] text-primary-light" />
    </span>
    <span className="text-base font-extrabold tracking-[-0.01em] text-text-primary">
      Industria<span className="text-primary-light">Link</span>
    </span>
  </Link>
);

export const PublicLayout: React.FC = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onEmployer = location.pathname.startsWith("/for-employers");
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => startSmoothScroll(), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* New page: close the drawer and start at the top (unless a #section was asked for). */
  useEffect(() => {
    setMobileOpen(false);
    if (!location.hash) scrollToY(0, false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (drawerRef.current) drawerRef.current.inert = !mobileOpen;
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    if (!mobileOpen) return () => { document.body.style.overflow = ""; };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [mobileOpen]);

  const isActivePath = (href: string) => (href === "/" ? location.pathname === "/" : location.pathname.startsWith(href));
  const primaryCta = onEmployer
    ? { label: "Post a job", href: app.employerSignUp(), className: "bg-accent text-[#15100a] hover:bg-amber-400" }
    : { label: "Get started", href: app.workerSignUp(), className: "bg-primary text-white hover:bg-primary-hover" };

  return (
    <div className="flex min-h-screen flex-col bg-background text-text-primary">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">
        Skip to content
      </a>

      <header
        className={`sticky top-0 z-40 select-none transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled ? "border-b border-border/70 bg-surface/90 shadow-[0_4px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_LINKS.map(({ label, href }) => {
              const active = isActivePath(href);
              return (
                <Link key={href} to={href} aria-current={active ? "page" : undefined}
                  className={`relative rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-200 focus-ring ${
                    active ? "bg-white/[0.06] text-text-primary" : "text-text-secondary hover:bg-white/[0.04] hover:text-text-primary"
                  }`}>
                  {label}
                  {active && <span className="absolute bottom-0.5 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-primary" aria-hidden="true" />}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <a href={app.signIn(onEmployer ? "employer" : "worker")} {...newTab(app.signIn(onEmployer ? "employer" : "worker"))} className="rounded-lg px-3.5 py-2 text-sm font-semibold text-text-secondary transition-colors hover:text-text-primary focus-ring">Sign in</a>
            <a href={primaryCta.href} {...newTab(primaryCta.href)} className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-bold transition-colors focus-ring ${primaryCta.className}`}>
              {primaryCta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <button type="button" onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} aria-controls="mobile-nav" aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-elevated text-text-secondary transition-colors hover:text-text-primary focus-ring md:hidden">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm animate-fade-in md:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />}

      <nav ref={drawerRef} id="mobile-nav" aria-label="Mobile navigation"
        className={`fixed right-0 top-0 z-50 flex h-full w-[min(320px,90vw)] flex-col border-l border-border bg-surface shadow-elevated transition-transform duration-300 ease-out-expo md:hidden ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <Logo onClick={() => setMobileOpen(false)} />
          <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-elevated hover:text-text-primary focus-ring">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul role="list" className="flex flex-col gap-1 px-3 py-4">
          {NAV_LINKS.map(({ label, href }) => {
            const active = isActivePath(href);
            return (
              <li key={href}>
                <Link to={href} aria-current={active ? "page" : undefined}
                  className={`flex h-12 items-center rounded-xl px-4 text-base font-semibold transition-colors ${active ? "border border-primary/20 bg-primary/10 text-primary-light" : "text-text-secondary hover:bg-elevated hover:text-text-primary"}`}>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mx-4 border-t border-border/60" />
        <div className="flex flex-col gap-2 px-4 py-4">
          <a href={app.workerSignUp()} {...newTab(app.workerSignUp())} className="flex h-12 items-center justify-center rounded-xl bg-primary text-base font-bold text-white">I’m looking for work</a>
          <a href={app.employerSignUp()} {...newTab(app.employerSignUp())} className="flex h-12 items-center justify-center rounded-xl bg-accent text-base font-bold text-[#15100a]">I’m hiring</a>
          <a href={app.signIn(onEmployer ? "employer" : "worker")} {...newTab(app.signIn(onEmployer ? "employer" : "worker"))} className="flex h-12 items-center justify-center rounded-xl border border-border bg-elevated text-base font-semibold text-text-secondary">Sign in</a>
        </div>
      </nav>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border/60 bg-[#07090D] pb-8 pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Logo />
              <p className="mt-4 max-w-xs text-sm leading-6 text-text-secondary">
                Industrial jobs for skilled workers, and a simpler way for employers to hire them. Odisha, India and abroad.
              </p>
              <p className="mt-4 max-w-xs text-sm leading-6 text-text-secondary">
                Free for workers. We never ask for money to get you a job.
              </p>
            </div>
            {FOOTER_COLUMNS.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-text-secondary">{col.heading}</h3>
                <ul role="list" className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("/") ? (
                        <Link to={link.href} className="rounded text-sm text-text-secondary transition-colors hover:text-text-primary focus-ring">{link.label}</Link>
                      ) : (
                        <a href={link.href} {...newTab(link.href)} className="rounded text-sm text-text-secondary transition-colors hover:text-text-primary focus-ring">{link.label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-14 flex flex-col gap-2 border-t border-border/40 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-text-muted">© {new Date().getFullYear()} IndustriaLink. All rights reserved.</p>
            <p className="text-xs text-text-muted">Odisha · India · Global</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
