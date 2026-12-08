import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] focus:ring-offset-2 dark:focus:ring-cyan-400 dark:focus:ring-offset-[#07111F]",
  {
    variants: {
      variant: {
        default:
          "border-indigo-200/70 bg-indigo-50 text-[#373E98] dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200",
        secondary:
          "border-sky-200/70 bg-sky-50 text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-200",
        turquoise:
          "border-sky-300/70 bg-sky-100/90 text-sky-800 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-200",
        gold:
          "border-amber-200/90 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
        success:
          "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
        destructive:
          "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
        outline:
          "border-sky-200/80 bg-white/95 text-slate-700 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-slate-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
