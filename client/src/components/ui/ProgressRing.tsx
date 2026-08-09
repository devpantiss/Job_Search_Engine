import React from "react";
import { cn } from "../../utils/cn";

interface ProgressRingProps {
  value: number; // 0 - 100
  size?: number; // width & height in px
  strokeWidth?: number;
  className?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 80,
  strokeWidth = 6,
  className,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  // Determine indicator color based on value
  const getColor = () => {
    if (value >= 80) return "stroke-success";
    if (value >= 50) return "stroke-accent";
    return "stroke-danger";
  };

  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg className="-rotate-90" width={size} height={size}>
        {/* Track */}
        <circle
          className="stroke-border fill-transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Fill */}
        <circle
          className={cn("fill-transparent transition-all duration-500 ease-out", getColor())}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      {/* Label overlay */}
      <span className="absolute text-xs font-black text-text-primary">{value}%</span>
    </div>
  );
};
export default ProgressRing;
