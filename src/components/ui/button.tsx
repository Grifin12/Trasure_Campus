import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2 dark:focus-visible:ring-cyan-400 dark:focus-visible:ring-offset-[#07111F] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] text-white shadow-sm hover:brightness-105 dark:from-cyan-500 dark:to-indigo-600 dark:shadow-[0_6px_18px_-6px_rgba(34,211,238,0.45)]",
        turquoise:
          "bg-sky-400 text-white shadow-sm hover:bg-sky-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400",
        gold:
          "bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-sm hover:brightness-105 dark:from-amber-400 dark:to-amber-500 dark:text-slate-950",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-sky-200/90 bg-white/95 text-[#373E98] shadow-sm hover:bg-sky-50/90 hover:border-sky-300 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-sky-100 dark:hover:bg-[#16304E] dark:hover:border-cyan-400/45",
        secondary:
          "bg-sky-100/80 text-sky-800 hover:bg-sky-200/70 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25",
        ghost:
          "text-slate-700 hover:bg-sky-50 hover:text-[#373E98] dark:text-slate-200 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-200",
        link: "text-sky-600 underline-offset-4 hover:underline dark:text-cyan-300",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-xl px-3 text-xs",
        lg: "h-12 rounded-2xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, type = "button", ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size, className }));

    if (asChild && React.isValidElement<{ className?: string }>(children)) {
      return React.cloneElement(children, {
        ...props,
        className: cn(classes, children.props.className),
      });
    }

    return (
      <button type={type} className={classes} ref={ref} {...props}>
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
