import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-zinc-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          "w-full rounded-lg border bg-surface-900/80 px-3 py-2.5 text-sm text-zinc-100",
          "placeholder:text-zinc-500 transition-colors",
          "focus:outline-none focus:ring-2 focus:ring-accent-500/40 focus:border-accent-500/50",
          error ? "border-danger-500/50" : "border-surface-600",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger-500">{error}</p>}
    </div>
  )
);

Input.displayName = "Input";
