/**
 * PublicLayout.tsx
 *
 * Premium 2026-era public layout:
 * - Scroll-aware navbar (transparent → frosted glass with elevation)
 * - Animated active nav indicator
 * - Full-height mobile drawer with overlay
 * - Rich footer with social links, newsletter placeholder
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import { FOOTER_COLUMNS } from "../utils/landingConfig";
import {
  HardHat,
  Layout,
  LogOut,
  Menu,
  X,
  Twitter,
  Linkedin,
  Github,
  ChevronDown,
  Sparkles,
  Bell,
  ArrowRight,
} from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Employee", href: "/for-employees" },
  { label: "Employer", href: "/for-employers" },
];

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  /* Scroll-aware nav */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close everything on route change */
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  /* Close profile on outside click */
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  /* Lock body scroll when mobile menu open */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const dashboardHref =
    user?.role === "employer"
      ? "/employer/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : "/employee/dashboard";

  const isActivePath = (href: string) => {
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href.split("#")[0]) && href !== "/";
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-40 select-none transition-all duration-300 ${
          scrolled
            ? "border-b border-border/60 bg-surface/95 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
            : "border-b border-transparent bg-transparent"
        }`}
        role="banner"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-ring rounded-lg"
            aria-label="IndustriaLink home"
          >
            <div
              aria-hidden="true"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/25 glow-blue transition-all duration-300 hover:bg-primary/25 hover:scale-105"
            >
              <HardHat className="h-4.5 w-4.5 text-primary" />
            </div>
            <span className="text-base font-black tracking-tight text-text-primary">
              Industria<span className="gradient-text-primary">Link</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map(({ label, href }) => {
              const active = isActivePath(href);
              return (
                <Link
                  key={href}
                  to={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-4 py-2 text-xs font-bold tracking-wide rounded-lg transition-all duration-200 focus-ring ${
                    active
                      ? "text-text-primary bg-white/5"
                      : "text-text-muted hover:text-text-secondary hover:bg-white/4"
                  }`}
                >
                  {label}
                  {active && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-primary animate-fade-in" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Auth area — desktop */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                {/* Notification bell (placeholder) */}
                <button
                  type="button"
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition focus-ring"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary border border-surface" aria-hidden="true" />
                </button>

                <Link to={dashboardHref}>
                  <Button variant="secondary" size="sm" icon={Layout}>
                    Dashboard
                  </Button>
                </Link>

                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((p) => !p)}
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    aria-label={`Account menu for ${user.name}`}
                    className="flex items-center gap-2 rounded-xl border border-border bg-elevated px-3 py-1.5 text-xs font-bold text-text-secondary hover:border-primary/30 hover:text-text-primary transition focus-ring"
                  >
                    <Avatar name={user.name} size="sm" sector={user.sector as any} />
                    <span className="max-w-[100px] truncate">{user.name.split(" ")[0]}</span>
                    <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`} />
                  </button>

                  {profileOpen && (
                    <div
                      role="menu"
                      aria-label="Account menu"
                      className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-elevated shadow-elevated py-1 z-50 animate-fade-in-down"
                    >
                      <div className="px-4 py-3 border-b border-border/60">
                        <p className="text-xs font-bold text-text-primary truncate">{user.name}</p>
                        <p className="text-2xs text-text-muted truncate mt-0.5">{user.email}</p>
                        <span className="mt-1.5 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-black text-primary capitalize">
                          {user.role}
                        </span>
                      </div>
                      <Link
                        to={dashboardHref}
                        role="menuitem"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-text-secondary hover:text-text-primary hover:bg-surface/50 transition"
                      >
                        <Layout className="h-3.5 w-3.5" aria-hidden="true" />
                        Dashboard
                      </Link>
                      <div className="border-t border-border/60 mt-1 pt-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => { logout(); setProfileOpen(false); }}
                          className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-danger hover:bg-danger/8 transition"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Sign In</Button>
                </Link>
                <Link to="/register/employee">
                  <Button size="sm">
                    Get Started
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden flex items-center justify-center h-9 w-9 rounded-xl border border-border bg-elevated text-text-secondary hover:text-text-primary transition focus-ring"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen
              ? <X className="h-5 w-5" />
              : <Menu className="h-5 w-5" />
            }
          </button>
        </div>
      </header>

      {/* ── Mobile overlay ───────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile drawer ─────────────────────────────────────────────────── */}
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        className={`fixed top-0 right-0 z-50 h-full w-[min(320px,90vw)] bg-surface border-l border-border shadow-elevated flex flex-col md:hidden transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <Link
            to="/"
            className="flex items-center gap-2 focus-ring rounded"
            onClick={() => setMobileOpen(false)}
          >
            <HardHat className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="text-sm font-black text-text-primary">
              Industria<span className="text-primary">Link</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-elevated transition focus-ring"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav links */}
        <ul role="list" className="flex flex-col gap-1 px-3 py-4">
          {NAV_LINKS.map(({ label, href }) => {
            const active = isActivePath(href);
            return (
              <li key={href}>
                <Link
                  to={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center h-11 px-4 rounded-xl text-sm font-bold transition ${
                    active
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-text-secondary hover:bg-elevated hover:text-text-primary"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Divider */}
        <div className="border-t border-border/60 mx-4" />

        {/* Auth actions */}
        <div className="px-4 py-4 flex flex-col gap-2">
          {isAuthenticated && user ? (
            <>
              {/* User info */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-elevated mb-1">
                <Avatar name={user.name} size="sm" sector={user.sector as any} />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-text-primary truncate">{user.name}</p>
                  <p className="text-2xs text-text-muted">{user.role}</p>
                </div>
              </div>
              <Link
                to={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-elevated text-sm font-bold text-text-secondary hover:text-text-primary transition"
              >
                <Layout className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-danger/20 bg-danger/6 text-sm font-bold text-danger"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register/employee"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-black text-white btn-press"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                I'm looking for work
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex h-11 items-center justify-center rounded-xl border border-border bg-elevated text-sm font-bold text-text-secondary hover:text-text-primary transition"
              >
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Bottom spacer with social */}
        <div className="mt-auto border-t border-border/60 px-4 py-4">
          <div className="flex items-center gap-3">
            <a href="#" aria-label="Twitter" className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-elevated transition focus-ring">
              <Twitter className="h-4 w-4" />
            </a>
            <a href="#" aria-label="LinkedIn" className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-elevated transition focus-ring">
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-3 text-2xs text-text-muted">© {new Date().getFullYear()} IndustriaLink</p>
        </div>
      </nav>

      {/* ── Main content ────────────────────────────────────────────────── */}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer
        role="contentinfo"
        className="border-t border-border/60 bg-[#07090D] pt-16 pb-8"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Grid */}
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-5">

            {/* Brand column — wider */}
            <div className="lg:col-span-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 focus-ring rounded w-fit"
                aria-label="IndustriaLink home"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/25">
                  <HardHat className="h-4 w-4 text-primary" aria-hidden="true" />
                </div>
                <span className="text-sm font-black text-text-primary">
                  Industria<span className="text-primary">Link</span>
                </span>
              </Link>

              <p className="mt-4 text-xs leading-relaxed text-text-muted max-w-xs">
                Premium industrial recruitment platform connecting certified blue-collar talent
                with verified core-sector employers across Odisha, India, and globally.
              </p>

              {/* Trust badges */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="pill border border-border bg-elevated text-text-muted">
                  GST Verified
                </span>
                <span className="pill border border-border bg-elevated text-text-muted">
                  Skill-based Matching
                </span>
                <span className="pill border border-emerald-500/20 bg-emerald-500/8 text-emerald-400">
                  ISO Compliant
                </span>
              </div>

              {/* Social links */}
              <div className="mt-6 flex items-center gap-2">
                {[
                  { icon: Twitter, label: "Twitter" },
                  { icon: Linkedin, label: "LinkedIn" },
                  { icon: Github, label: "GitHub" },
                ].map(({ icon: Icon, label }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-elevated text-text-muted hover:text-text-primary hover:border-primary/30 transition focus-ring"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Nav columns */}
            {FOOTER_COLUMNS.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h3 className="text-2xs font-black uppercase tracking-widest text-text-secondary mb-4">
                  {col.heading}
                </h3>
                <ul role="list" className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-text-muted hover:text-text-primary transition focus-ring rounded"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.href}
                          className="text-xs text-text-muted hover:text-text-primary transition focus-ring rounded"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="mt-14 pt-6 border-t border-border/40 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-2xs text-text-muted">
              © {new Date().getFullYear()} IndustriaLink. All rights reserved.
            </p>
            <p className="text-2xs text-text-muted">
              Built with ❤ for Odisha's core-sector workforce · India · Global
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
