import React from "react";
import { cn } from "../../utils/cn";
import { SectorKey } from "../../types/sector.types";
import { ApplicationStatus } from "../../types/application.types";
import { HardHat, Flame, Ship, Droplet, Truck, Zap } from "lucide-react";

interface SectorBadgeProps {
  sector: SectorKey;
  className?: string;
}

const sectorMeta = {
  mining: { label: "Mining", color: "bg-sector-mining/10 text-sector-mining border-sector-mining/20", icon: HardHat },
  aluminium: { label: "Aluminium", color: "bg-sector-aluminium/10 text-sector-aluminium border-sector-aluminium/20", icon: Flame },
  shipping: { label: "Shipping", color: "bg-sector-shipping/10 text-sector-shipping border-sector-shipping/20", icon: Ship },
  petroleum: { label: "Petroleum", color: "bg-sector-petroleum/10 text-sector-petroleum border-sector-petroleum/20", icon: Droplet },
  logistics: { label: "Logistics", color: "bg-sector-logistics/10 text-sector-logistics border-sector-logistics/20", icon: Truck },
  automotive: { label: "Automotive (EV)", color: "bg-sector-automotive/10 text-sector-automotive border-sector-automotive/20", icon: Zap },
};

export const SectorBadge: React.FC<SectorBadgeProps> = ({ sector, className }) => {
  const config = sectorMeta[sector] || { label: sector, color: "bg-surface text-text-secondary border-border", icon: HardHat };
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
        config.color,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {config.label}
    </span>
  );
};

interface StatusBadgeProps {
  status: ApplicationStatus | "pending" | "approved" | "verified" | "rejected" | "suspended";
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const getStyles = () => {
    switch (status) {
      case "applied":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "shortlisted":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "interview_scheduled":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "offer_extended":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "hired":
        return "bg-green-500/10 text-green-400 border-green-500/25";

      case "rejected":
      case "suspended":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "withdrawn":
        return "bg-text-muted/10 text-text-secondary border-border";
      case "pending":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "approved":
      case "verified":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      default:
        return "bg-surface text-text-secondary border-border";
    }
  };

  const getLabel = () => {
    return status.replace("_", " ").toUpperCase();
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] tracking-wide font-black border",
        getStyles(),
        className
      )}
    >
      {getLabel()}
    </span>
  );
};
