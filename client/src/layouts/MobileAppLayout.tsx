import React, { useEffect, useMemo, useState } from "react";
import { LucideIcon, Bell, Grid2X2, HardHat, LogOut, X } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import Avatar from "../components/ui/Avatar";
import { useAuth } from "../hooks/useAuth";
import { SectorKey } from "../types/sector.types";
import { cn } from "../utils/cn";

export interface MobileNavItem {
  label: string;
  desktopLabel?: string;
  shortLabel?: string;
  icon: LucideIcon;
  path: string;
}

export type AppTheme = "blue" | "amber" | "red";

interface MobileAppLayoutProps {
  items: MobileNavItem[];
  roleLabel: string;
  theme: AppTheme;
}

const THEMES: Record<AppTheme, { accent: string; soft: string; border: string; glow: string }> = {
  blue: {
    accent: "text-blue-400",
    soft: "bg-blue-500/12",
    border: "border-blue-500/20",
    glow: "shadow-[0_-12px_35px_rgba(37,99,235,0.08)]",
  },
  amber: {
    accent: "text-amber-400",
    soft: "bg-amber-500/12",
    border: "border-amber-500/20",
    glow: "shadow-[0_-12px_35px_rgba(245,158,11,0.07)]",
  },
  red: {
    accent: "text-red-400",
    soft: "bg-red-500/10",
    border: "border-red-500/20",
    glow: "shadow-[0_-12px_35px_rgba(239,68,68,0.07)]",
  },
};

function activeFor(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

const MobileAppLayout: React.FC<MobileAppLayoutProps> = ({ items, roleLabel, theme }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const colors = THEMES[theme];

  useEffect(() => setMoreOpen(false), [pathname]);

  const currentItem = useMemo(
    () => [...items].sort((a, b) => b.path.length - a.path.length).find((item) => activeFor(pathname, item.path)),
    [items, pathname]
  );
  const primaryItems = items.slice(0, 4);
  const overflowItems = items.slice(4);
  const overflowActive = overflowItems.some((item) => activeFor(pathname, item.path));

  return (
    <div className="mobile-app-stage min-h-dvh bg-background text-text-primary">
      <div className="mobile-app-frame relative flex h-dvh w-full flex-col overflow-hidden bg-background">
        <header className="mobile-app-header z-30 shrink-0 border-b border-white/[0.06] bg-[#0b0e14]/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-2xl border", colors.soft, colors.border)}>
                <HardHat className={cn("h-5 w-5", colors.accent)} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className={cn("text-[10px] font-black uppercase tracking-[0.16em]", colors.accent)}>{roleLabel}</p>
                <h1 className="truncate text-[17px] font-black tracking-tight text-text-primary sm:text-[19px]">
                  {currentItem?.label ?? "IndustriaLink"}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-2xl border border-white/[0.06] bg-white/[0.035] text-text-secondary transition active:scale-95"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full border-2 border-[#0b0e14] bg-red-500" />
              </button>
              {user && <Avatar name={user.name} size="sm" sector={user.sector as SectorKey} />}
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="mobile-app-main flex-1 overflow-y-auto overflow-x-hidden px-4 pb-28 pt-4 sm:px-6 sm:pt-6"
          tabIndex={-1}
        >
          <Outlet />
        </main>

        <nav
          aria-label={`${roleLabel} navigation`}
          className={cn(
            "mobile-bottom-nav absolute inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-[#0b0e14]/95 px-2 pb-[max(0.55rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-2xl sm:px-6",
            colors.glow
          )}
        >
          <div className="mx-auto grid max-w-2xl grid-cols-5 gap-1 sm:gap-2">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => cn(
                    "flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[9px] font-extrabold transition active:scale-95 sm:flex-row sm:gap-2 sm:text-xs",
                    isActive ? cn(colors.soft, colors.accent) : "text-text-muted"
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
                  <span className="max-w-full truncate">{item.shortLabel ?? item.label}</span>
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-expanded={moreOpen}
              className={cn(
                "flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[9px] font-extrabold transition active:scale-95 sm:flex-row sm:gap-2 sm:text-xs",
                overflowActive || moreOpen ? cn(colors.soft, colors.accent) : "text-text-muted"
              )}
            >
              <Grid2X2 className="h-[19px] w-[19px]" aria-hidden="true" />
              <span>More</span>
            </button>
          </div>
        </nav>

        {moreOpen && (
          <div className="absolute inset-0 z-50 flex items-end bg-black/65 backdrop-blur-sm" role="presentation" onClick={() => setMoreOpen(false)}>
            <section
              role="dialog"
              aria-modal="true"
              aria-label="More navigation"
              onClick={(event) => event.stopPropagation()}
              className="mx-auto w-full max-w-2xl rounded-t-[28px] border-t border-x border-white/10 bg-[#11151d] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl animate-slide-in-up sm:px-6"
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-base font-black">More</p>
                  <p className="text-[11px] text-text-muted">Account and additional pages</p>
                </div>
                <button type="button" onClick={() => setMoreOpen(false)} className="grid h-9 w-9 place-items-center rounded-full bg-white/5 text-text-secondary" aria-label="Close menu">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {overflowItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeFor(pathname, item.path);
                  return (
                    <NavLink key={item.path} to={item.path} className={cn("flex min-h-16 items-center gap-3 rounded-2xl border px-3 text-xs font-bold", isActive ? cn(colors.soft, colors.border, colors.accent) : "border-white/[0.06] bg-white/[0.025] text-text-secondary")}>
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>

              {user && (
                <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-3">
                  <Avatar name={user.name} size="sm" sector={user.sector as SectorKey} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-text-primary">{user.name}</p>
                    <p className="truncate text-[10px] text-text-muted">{user.email}</p>
                  </div>
                  <button type="button" onClick={logout} className="grid h-10 w-10 place-items-center rounded-xl bg-red-500/10 text-red-400" aria-label="Logout">
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileAppLayout;
