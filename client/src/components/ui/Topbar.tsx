/**
 * Topbar.tsx — Premium 2026 topbar
 *
 * Features:
 *  - Dynamic route-based breadcrumb
 *  - Role chip with theme color
 *  - Notification bell with red dot badge
 *  - User avatar dropdown (name, email, role, logout)
 *  - Search placeholder (Cmd+K / /)
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, ChevronRight, Search, LogOut, Layout, ChevronDown } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Avatar from "./Avatar";
import { cn } from "../../utils/cn";
import { SectorKey } from "../../types/sector.types";
import { SidebarTheme } from "./Sidebar";

interface TopbarProps {
  roleBadgeText?: string;
  roleBadgeColor?: string;
  theme?: SidebarTheme;
}

/* Convert path segment to human-readable label */
function segmentToLabel(seg: string): string {
  const MAP: Record<string, string> = {
    employee: "Worker Portal",
    employer: "Employer Portal",
    admin: "Admin Center",
    dashboard: "Overview",
    "browse-jobs": "Browse Jobs",
    applications: "Applications",
    saved: "Saved Jobs",
    profile: "My Profile",
    documents: "Documents",
    "post-job": "Post a Job",
    jobs: "Active Jobs",
    candidates: "Candidate Pool",
    analytics: "Analytics",
    workers: "Manage Workers",
    employers: "Manage Employers",
    verifications: "Verification Queue",
    "audit-log": "Audit Log",
  };
  return MAP[seg] ?? seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const THEME_BADGE: Record<SidebarTheme, string> = {
  blue: "bg-primary/12 text-primary border-primary/25",
  amber: "bg-amber-500/12 text-amber-400 border-amber-500/25",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
};

export const Topbar: React.FC<TopbarProps> = ({
  roleBadgeText,
  roleBadgeColor,
  theme = "blue",
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  /* Close on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Close on route change */
  useEffect(() => setProfileOpen(false), [location.pathname]);

  /* Build breadcrumb from path */
  const segments = location.pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((seg, i) => ({
    label: segmentToLabel(seg),
    path: "/" + segments.slice(0, i + 1).join("/"),
    isLast: i === segments.length - 1,
  }));

  const dashboardHref =
    user?.role === "employer"
      ? "/employer/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : "/employee/dashboard";

  const badgeCls = roleBadgeColor ?? THEME_BADGE[theme];

  return (
    <header
      className="flex h-16 shrink-0 items-center justify-between border-b border-[#1E2330] bg-[#0D1117] px-5 z-20"
      role="banner"
    >
      {/* ── Left: Breadcrumb ── */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0">
        {breadcrumbs.map((crumb, i) => (
          <React.Fragment key={crumb.path}>
            {i > 0 && (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-text-muted/40" aria-hidden="true" />
            )}
            {crumb.isLast ? (
              <span className="text-sm font-black text-text-primary truncate" aria-current="page">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.path}
                className="text-sm font-bold text-text-muted hover:text-text-primary transition truncate focus-ring rounded"
              >
                {crumb.label}
              </Link>
            )}
          </React.Fragment>
        ))}
        {roleBadgeText && (
          <span className={cn(
            "ml-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-widest shrink-0",
            badgeCls
          )}>
            {roleBadgeText}
          </span>
        )}
      </nav>

      {/* ── Right: Actions ── */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Search hint */}
        <button
          type="button"
          aria-label="Search (press /)"
          className="hidden sm:flex h-8 items-center gap-2 rounded-lg border border-[#1E2330] bg-white/3 px-3 text-xs text-text-muted hover:text-text-primary hover:bg-white/5 transition focus-ring"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Search</span>
          <kbd className="ml-2 rounded border border-[#2A2D3A] bg-elevated px-1.5 py-0.5 text-[10px] font-black text-text-muted/60">/</kbd>
        </button>

        {/* Notification bell */}
        <button
          type="button"
          aria-label="View notifications"
          className="relative flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition focus-ring"
        >
          <Bell className="h-4.5 w-4.5" aria-hidden="true" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 border border-[#0D1117]" aria-label="Unread notifications" />
        </button>

        {/* User profile dropdown */}
        {user && (
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
              className="flex items-center gap-2 rounded-xl border border-[#1E2330] bg-white/3 py-1.5 pl-1.5 pr-3 hover:bg-white/5 hover:border-white/10 transition focus-ring"
            >
              <Avatar name={user.name} size="sm" sector={user.sector as SectorKey} />
              <div className="hidden sm:block text-left">
                <p className="text-[12px] font-bold text-text-primary leading-tight max-w-[100px] truncate">{user.name.split(" ")[0]}</p>
                <p className="text-[10px] text-text-muted leading-tight capitalize">{user.role}</p>
              </div>
              <ChevronDown className={cn("h-3.5 w-3.5 text-text-muted transition-transform duration-200 hidden sm:block", profileOpen && "rotate-180")} />
            </button>

            {/* Dropdown */}
            {profileOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 z-50 w-60 rounded-2xl border border-[#1E2330] bg-[#111318] shadow-elevated py-1.5 animate-fade-in-down"
              >
                {/* User info */}
                <div className="px-4 pb-3 pt-2 border-b border-[#1E2330]">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} size="md" sector={user.sector as SectorKey} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-text-primary truncate">{user.name}</p>
                      <p className="text-[11px] text-text-muted truncate">{user.email}</p>
                      <span className={cn("mt-1 inline-block rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest", badgeCls)}>
                        {roleBadgeText ?? user.role}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <div className="py-1">
                  <Link
                    to={dashboardHref}
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-text-secondary hover:text-text-primary hover:bg-white/4 transition"
                  >
                    <Layout className="h-4 w-4 text-text-muted" aria-hidden="true" />
                    Dashboard
                  </Link>
                </div>

                <div className="border-t border-[#1E2330] pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={logout}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-danger/70 hover:text-danger hover:bg-red-500/6 transition"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Topbar;
