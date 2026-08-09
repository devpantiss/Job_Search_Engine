import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

interface SlideOverProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const SlideOver: React.FC<SlideOverProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div className={cn("fixed inset-0 z-50 overflow-hidden", isOpen ? "pointer-events-auto" : "pointer-events-none")}>
      {/* Backdrop */}
      <div
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <div className="absolute inset-x-0 bottom-0 flex justify-center lg:inset-y-0 lg:left-auto lg:right-0 lg:bottom-auto lg:pl-10">
        {/* Panel Container */}
        <div
          className={cn(
            "w-full max-w-[520px] max-h-[90dvh] rounded-t-[28px] bg-elevated border border-border shadow-2xl flex flex-col transition-transform duration-300 transform lg:h-full lg:w-screen lg:max-w-2xl lg:max-h-none lg:rounded-none lg:border-y-0 lg:border-r-0",
            isOpen ? "translate-y-0 lg:translate-x-0" : "translate-y-full lg:translate-y-0 lg:translate-x-full"
          )}
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-border flex items-center justify-between">
            {title ? (
              <h2 className="text-lg font-bold text-text-primary tracking-wide">{title}</h2>
            ) : (
              <div />
            )}
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text-primary p-1.5 hover:bg-surface rounded-lg transition"
              aria-label="Close panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">{children}</div>
        </div>
      </div>
    </div>
  );
};
export default SlideOver;
