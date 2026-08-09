import React, { forwardRef } from "react";
import { cn } from "../../utils/cn";

interface Option {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Option[];
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, error, hint, ...props }, ref) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-semibold text-text-secondary tracking-wide uppercase">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={cn(
            "w-full bg-surface border border-border rounded-lg py-2.5 px-3.5 text-sm text-text-primary outline-none transition duration-200 focus:border-primary focus:glow-blue disabled:opacity-50 appearance-none cursor-pointer",
            error ? "border-danger focus:border-danger focus:ring-0" : "",
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-surface text-text-primary">
              {opt.label}
            </option>
          ))}
        </select>
        {error && <span className="text-xs font-bold text-danger">{error}</span>}
        {hint && !error && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;
