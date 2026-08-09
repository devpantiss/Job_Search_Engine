import React from "react";
import { cn } from "../../utils/cn";
import { SectorKey } from "../../types/sector.types";

interface AvatarProps {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  sector?: SectorKey;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = "md", sector, className }) => {
  const getInitials = (fullName: string) => {
    const parts = fullName.split(" ").filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const sizes = {
    sm: "h-7 w-7 text-[10px]",
    md: "h-10 w-10 text-xs",
    lg: "h-14 w-14 text-base",
    xl: "h-20 w-20 text-xl",
  };

  const getBgColor = () => {
    switch (sector) {
      case "mining":
        return "bg-sector-mining/20 text-sector-mining border-sector-mining/30";
      case "aluminium":
        return "bg-sector-aluminium/20 text-sector-aluminium border-sector-aluminium/30";
      case "shipping":
        return "bg-sector-shipping/20 text-sector-shipping border-sector-shipping/30";
      case "petroleum":
        return "bg-sector-petroleum/20 text-sector-petroleum border-sector-petroleum/30";
      case "logistics":
        return "bg-sector-logistics/20 text-sector-logistics border-sector-logistics/30";
      case "automotive":
        return "bg-sector-automotive/20 text-sector-automotive border-sector-automotive/30";
      default:
        return "bg-primary/20 text-primary border-primary/30";
    }
  };

  return (
    <div
      className={cn(
        "rounded-full border flex items-center justify-center font-black select-none shrink-0",
        sizes[size],
        getBgColor(),
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
};
export default Avatar;
