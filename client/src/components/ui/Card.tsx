import React from "react";
import { cn } from "../../utils/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverGlow?: boolean;
}

export const Card: React.FC<CardProps> = ({ className, hoverGlow = false, children, ...props }) => {
  return (
    <div
      className={cn(
        "app-card bg-surface border border-border rounded-xl p-6 transition duration-300",
        hoverGlow ? "glow-blue-hover" : "",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
export default Card;
