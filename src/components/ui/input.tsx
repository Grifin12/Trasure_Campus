import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-2xl border border-sky-200/80 bg-white/95 px-3.5 py-2 text-sm text-slate-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:border-sky-400 disabled:cursor-not-allowed disabled:opacity-50 transition-colors dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus-visible:ring-cyan-400 dark:focus-visible:border-cyan-400",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
