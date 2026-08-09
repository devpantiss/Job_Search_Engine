/**
 * Sidebar.tsx — Premium 2026 theme-aware collapsible sidebar
 *
 * Supports three platform themes:
 *   - "blue"  → Employee Worker Portal
 *   - "amber" → Employer Hiring Portal
 *   - "red"   → Admin Control Center
 *
 * Features:
 *  - Smooth collapse/expand with icon-only mode + tooltip
 *  - Animated active left-bar indicator per theme
 *  - User card at bottom with avatar + role chip
 *  - Hover glow on active item
 *  - Mobile: hidden (handled by layout)
 */
import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { LucideIcon, Menu, LogOut, HardHat, ChevronLeft } from "lucide-react";
import { cn } from "../../utils/cn";
import { useAuth } from "../../hooks/useAuth";
import Avatar from "./Avatar";
import { SectorKey } from "../../types/sector.types";

export type SidebarTheme = "blue" | "amber" | "red";

interface SidebarItem {
  label: string;
  icon: LucideIcon;
  path: string;
  badge?: number;
}

interface SidebarProps {
  items: SidebarItem[];
  onLogout: () => void;
  theme?: SidebarTheme;
  roleLabel?: string;
  className?: string;
}

/* Per-theme design tokens */
const THEMES: Record<
  SidebarTheme,
  {
    bg: string;
    border: string;
    logoRing: string;
    logoIcon: string;
    roleBg: string;
    roleText: string;
    activeBg: string;
    activeText: string;
    activeBar: string;
    activeGlow: string;
    hoverBg: string;
    hoverText: string;
  }
> = {
  blue: {
    bg: "bg-[#0D1117]",
    border: "border-[#1E2330]",
    logoRing: "bg-primary/15 border border-primary/30",
    logoIcon: "text-primary",
    roleBg: "bg-primary/12 border-primary/25",
    roleText: "text-primary",
    activeBg: "bg-primary/10",
    activeText: "text-primary",
    activeBar: "bg-primary",
    activeGlow: "shadow-[0_0_12px_rgba(37,99,235,0.25)]",
    hoverBg: "hover:bg-white/4",
    hoverText: "hover:text-text-primary",
  },
  amber: {
    bg: "bg-[#0E0C07]",
    border: "border-[#2A2510]",
    logoRing: "bg-amber-500/12 border border-amber-500/25",
    logoIcon: "text-amber-400",
    roleBg: "bg-amber-500/10 border-amber-500/20",
    roleText: "text-amber-400",
    activeBg: "bg-amber-500/10",
    activeText: "text-amber-400",
    activeBar: "bg-amber-400",
    activeGlow: "shadow-[0_0_12px_rgba(245,158,11,0.2)]",
    hoverBg: "hover:bg-white/4",
    hoverText: "hover:text-text-primary",
  },
  red: {
    bg: "bg-[#0E0A0A]",
    border: "border-[#2A1818]",
    logoRing: "bg-red-500/12 border border-red-500/25",
    logoIcon: "text-red-400",
    roleBg: "bg-red-500/10 border-red-500/20",
    roleText: "text-red-400",
    activeBg: "bg-red-500/8",
    activeText: "text-red-400",
    activeBar: "bg-red-500",
    activeGlow: "shadow-[0_0_12px_rgba(239,68,68,0.2)]",
    hoverBg: "hover:bg-white/4",
    hoverText: "hover:text-text-primary",
  },
};

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  onLogout,
  theme = "blue",
  roleLabel,
  className,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const t = THEMES[theme];

  return (
    <aside
      className={cn(
        "flex h-screen flex-col transition-all duration-300 shrink-0 select-none z-30 relative",
        t.bg,
        "border-r",
        t.border,
        collapsed ? "w-[72px]" : "w-[240px]",
        className
      )}
      aria-label="Platform navigation"
    >
      {/* ── Brand header ── */}
      <div className={cn("flex h-16 items-center border-b px-4", t.border, collapsed ? "justify-center" : "justify-between")}>
        {!collapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl shrink-0", t.logoRing)}>
              <HardHat className={cn("h-4 w-4", t.logoIcon)} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm font-black tracking-tight text-text-primary truncate">
                Industria<span className={t.roleText}>Link</span>
              </span>
              {roleLabel && (
                <span className={cn("block text-[9px] font-black uppercase tracking-widest border rounded-sm px-1 py-px mt-0.5 w-fit", t.roleBg, t.roleText)}>
                  {roleLabel}
                </span>
              )}
            </div>
          </div>
        )}
        {collapsed && (
          <div className={cn("flex h-8 w-8 items-center justify-center rounded-xl", t.logoRing)}>
            <HardHat className={cn("h-4 w-4", t.logoIcon)} aria-hidden="true" />
          </div>
        )}

        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-white/6 transition focus-ring"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="mx-auto mt-3 flex h-7 w-7 items-center justify-center rounded-lg text-text-muted hover:text-text-primary hover:bg-white/6 transition focus-ring"
          aria-label="Expand sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>
      )}

      {/* ── Nav items ── */}
      <nav
        className="flex-1 overflow-y-auto overflow-x-hidden py-4 scrollbar-hide"
        aria-label={`${roleLabel ?? "Platform"} navigation`}
      >
        {!collapsed && (
          <p className="mb-1 px-4 text-[9px] font-black uppercase tracking-widest text-text-muted/60">
            Navigation
          </p>
        )}
        <ul role="list" className="flex flex-col gap-0.5 px-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    cn(
                      "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all duration-150 group outline-none focus-visible:ring-1 focus-visible:ring-white/20",
                      isActive
                        ? cn("rounded-l-none border-l-2 pl-2.5", t.activeBg, t.activeText, t.activeGlow)
                        : cn("text-text-muted/70", t.hoverBg, t.hoverText)
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={cn("h-5 w-5 shrink-0 transition-transform duration-150", isActive ? "" : "group-hover:scale-110")} aria-hidden="true" />
                      {!collapsed && (
                        <span className="truncate text-[13px]">{item.label}</span>
                      )}
                      {/* Badge */}
                      {!collapsed && item.badge !== undefined && item.badge > 0 && (
                        <span className={cn("ml-auto flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black", t.roleBg, t.roleText)}>
                          {item.badge > 9 ? "9+" : item.badge}
                        </span>
                      )}
                      {/* Collapsed tooltip */}
                      {collapsed && (
                        <span className={cn(
                          "pointer-events-none absolute left-[68px] z-50 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold shadow-elevated opacity-0 group-hover:opacity-100 transition-opacity duration-150",
                          t.bg, t.border, "text-text-primary"
                        )}>
                          {item.label}
                          {item.badge !== undefined && item.badge > 0 && (
                            <span className={cn("ml-2 rounded-full px-1.5 py-0.5 text-[9px] font-black", t.roleBg, t.roleText)}>
                              {item.badge}
                            </span>
                          )}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ── User card + logout ── */}
      <div className={cn("border-t p-3", t.border)}>
        {user && !collapsed && (
          <div className={cn("mb-2 flex items-center gap-2.5 rounded-xl px-3 py-2.5 border", t.border, "bg-white/3")}>
            <Avatar name={user.name} size="sm" sector={user.sector as SectorKey} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold text-text-primary leading-tight">{user.name}</p>
              <p className="truncate text-[10px] text-text-muted leading-tight">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
          aria-label="Logout"
          className={cn(
            "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-danger/70 transition-all duration-150 group",
            "hover:bg-red-500/8 hover:text-danger focus-ring",
            collapsed && "justify-center"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
          {!collapsed && <span className="text-[13px]">Logout</span>}
          {collapsed && (
            <span className={cn(
              "pointer-events-none absolute left-[68px] z-50 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold shadow-elevated opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-danger",
              t.bg, t.border
            )}>
              Logout
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
