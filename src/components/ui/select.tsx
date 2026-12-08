"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectContextValue {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  labels: Map<string, string>;
  listboxId: string;
  disabled?: boolean;
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelectContext() {
  const ctx = React.useContext(SelectContext);
  if (!ctx) {
    throw new Error("Select components must be used within a <Select> root.");
  }
  return ctx;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function collectSelectLabels(
  nodes: React.ReactNode,
  map: Map<string, string>
) {
  React.Children.forEach(nodes, (child) => {
    if (!React.isValidElement<{ value?: string; children?: React.ReactNode }>(child)) {
      return;
    }
    if (child.type === SelectItem && typeof child.props.value === "string") {
      map.set(child.props.value, extractText(child.props.children));
    } else if (child.props.children) {
      collectSelectLabels(child.props.children, map);
    }
  });
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}

function Select({
  value,
  defaultValue = "",
  onValueChange,
  disabled,
  children,
}: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listboxId = React.useId();

  const selectedValue = value !== undefined ? value : internalValue;

  const labels = React.useMemo(() => {
    const map = new Map<string, string>();
    collectSelectLabels(children, map);
    return map;
  }, [children]);

  const handleValueChange = React.useCallback(
    (next: string) => {
      if (value === undefined) {
        setInternalValue(next);
      }
      onValueChange?.(next);
      setOpen(false);
    },
    [value, onValueChange]
  );

  React.useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <SelectContext.Provider
      value={{
        value: selectedValue,
        onValueChange: handleValueChange,
        open,
        setOpen,
        labels,
        listboxId,
        disabled,
      }}
    >
      <div ref={containerRef} className="relative w-full">
        {children}
      </div>
    </SelectContext.Provider>
  );
}

export type SelectTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, children, disabled: triggerDisabled, onClick, ...props }, ref) => {
    const { open, setOpen, listboxId, disabled } = useSelectContext();
    const isDisabled = disabled || triggerDisabled;

    return (
      <button
        ref={ref}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        disabled={isDisabled}
        onClick={(e) => {
          onClick?.(e);
          if (!isDisabled) setOpen((prev) => !prev);
        }}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-white/95 px-3.5 py-2 text-sm text-slate-800 ring-offset-background focus:outline-none focus:ring-2 focus:ring-[#0EA5E9] focus:border-sky-400 disabled:cursor-not-allowed disabled:opacity-50 transition-colors dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-slate-100 dark:focus:ring-cyan-400 dark:focus:border-cyan-400",
          className
        )}
        {...props}
      >
        <span className="truncate text-left">{children}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-sky-500 transition-transform duration-150 dark:text-cyan-300",
            open && "rotate-180"
          )}
        />
      </button>
    );
  }
);
SelectTrigger.displayName = "SelectTrigger";

export interface SelectValueProps {
  placeholder?: string;
}

function SelectValue({ placeholder }: SelectValueProps) {
  const { value, labels } = useSelectContext();
  const displayLabel = value ? labels.get(value) ?? value : undefined;

  if (!displayLabel) {
    return <span className="text-slate-400">{placeholder}</span>;
  }
  return <span>{displayLabel}</span>;
}

const SelectContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { open, listboxId } = useSelectContext();
  if (!open) return null;

  return (
    <div
      ref={ref}
      id={listboxId}
      role="listbox"
      className={cn(
        "absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-64 overflow-y-auto rounded-2xl border border-sky-100 bg-white p-1.5 shadow-[0_14px_34px_-10px_rgba(14,165,233,0.22)] animate-in fade-in-0 zoom-in-95 duration-100 dark:border-cyan-400/25 dark:bg-[#0C1B2E] dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.7)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});
SelectContent.displayName = "SelectContent";

export interface SelectItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

const SelectItem = React.forwardRef<HTMLButtonElement, SelectItemProps>(
  ({ className, value, children, disabled, ...props }, ref) => {
    const { value: selectedValue, onValueChange } = useSelectContext();
    const isSelected = selectedValue === value;

    return (
      <button
        ref={ref}
        type="button"
        role="option"
        aria-selected={isSelected}
        disabled={disabled}
        onClick={() => onValueChange(value)}
        className={cn(
          "relative flex w-full cursor-pointer select-none items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-sky-50 hover:text-[#373E98] focus:bg-sky-50 focus:outline-none disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-200 dark:focus:bg-cyan-500/15",
          isSelected
            ? "bg-sky-50 font-semibold text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-200"
            : "text-slate-700 dark:text-slate-200",
          className
        )}
        {...props}
      >
        <span className="truncate">{children}</span>
        {isSelected && <Check className="h-4 w-4 shrink-0 text-[#0EA5E9] dark:text-cyan-300" />}
      </button>
    );
  }
);
SelectItem.displayName = "SelectItem";

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
