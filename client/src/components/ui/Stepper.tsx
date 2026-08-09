import React from "react";
import { LucideIcon, Check } from "lucide-react";
import { cn } from "../../utils/cn";

interface Step {
  label: string;
  icon: LucideIcon;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
}

export const Stepper: React.FC<StepperProps> = ({ steps, currentStep, completedSteps }) => {
  return (
    <div className="w-full py-4">
      {/* Mobile progress indicator */}
      <div className="flex md:hidden flex-col items-center gap-1">
        <span className="text-xs font-bold text-text-secondary tracking-widest uppercase">
          Step {currentStep + 1} of {steps.length}
        </span>
        <span className="text-sm font-black text-text-primary">
          {steps[currentStep]?.label}
        </span>
        <div className="w-full bg-border h-1.5 rounded-full overflow-hidden mt-2">
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Desktop stepper */}
      <div className="hidden md:flex items-center justify-between w-full relative">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = completedSteps.includes(idx);
          const isActive = idx === currentStep;

          return (
            <React.Fragment key={idx}>
              {/* Connection line */}
              {idx > 0 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-4 transition-all duration-300",
                    isCompleted ? "bg-primary" : "bg-border"
                  )}
                />
              )}

              {/* Step circle */}
              <div className="flex flex-col items-center gap-2 shrink-0 z-10">
                <div
                  className={cn(
                    "h-10 w-10 rounded-full border-2 grid place-items-center transition duration-300",
                    isCompleted
                      ? "bg-primary border-primary text-text-primary"
                      : isActive
                      ? "border-primary text-primary animate-pulse shadow-[0_0_8px_rgba(37,99,235,0.4)]"
                      : "border-border text-text-muted bg-surface"
                  )}
                >
                  {isCompleted ? <Check className="h-5 w-5 stroke-[3px]" /> : <Icon className="h-5 w-5" />}
                </div>
                <span
                  className={cn(
                    "text-xs font-semibold tracking-wide transition duration-300",
                    isActive ? "text-primary font-black" : isCompleted ? "text-text-primary" : "text-text-muted"
                  )}
                >
                  {step.label}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
export default Stepper;
