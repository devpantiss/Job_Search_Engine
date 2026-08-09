import React, { forwardRef, useState } from "react";
import { LucideIcon, Eye, EyeOff } from "lucide-react";
import { cn } from "../../utils/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", label, error, hint, icon: Icon, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const currentType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-3.5 text-text-muted">
              <Icon className="h-4.5 w-4.5 shrink-0" />
            </div>
          )}
          <input
            type={currentType}
            ref={ref}
            className={cn(
              "w-full bg-surface border border-border rounded-lg py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition duration-200 focus:border-primary focus:glow-blue disabled:opacity-50",
              Icon ? "pl-11" : "px-3.5",
              isPassword ? "pr-11" : "pr-3.5",
              error ? "border-danger focus:border-danger focus:ring-0" : "",
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 text-text-muted hover:text-text-secondary transition focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          )}
        </div>
        {error && <span className="text-xs font-bold text-danger">{error}</span>}
        {hint && !error && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
