import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface EgeLogoProps {
  /**
   * "dark": Canlı gökyüzü/indigo degrade zeminler için (beyaz metin + temiz dairesel logo)
   * "light": Aydınlık beyaz/buzlu cam zeminler için (canlı indigo metin + düz logo)
   */
  variant?: "dark" | "light";
  /** Logo yanındaki "Ege'yi Keşfet" metin kilidini göster */
  showText?: boolean;
  /** Alt başlık gösterilsin mi (örn. Bornova Kampüsü) */
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 34, title: "text-sm", subtitle: "text-[10px]" },
  md: { icon: 42, title: "text-base", subtitle: "text-[11px]" },
  lg: { icon: 64, title: "text-2xl", subtitle: "text-xs" },
} as const;

/**
 * Ege Üniversitesi resmi ambleminden ilham alan modern, ferah
 * "Ege'yi Keşfet" uygulama logosu (düz/flat vektör).
 */
export function EgeLogo({
  variant = "light",
  showText = true,
  subtitle = "BORNOVA KAMPÜSÜ HAZİNE AVI",
  size = "md",
  className,
}: EgeLogoProps) {
  const dimensions = SIZE_MAP[size];
  const isDarkBg = variant === "dark";

  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full",
          isDarkBg
            ? "bg-white/95 p-[2px] ring-2 ring-white/30"
            : "dark:bg-[#11243C]/90 dark:p-[2px] dark:ring-1 dark:ring-cyan-400/25"
        )}
      >
        <Image
          src="/icons/ege-kesfet-logo.svg"
          alt="Ege'yi Keşfet Uygulama Logosu"
          width={dimensions.icon}
          height={dimensions.icon}
          priority
          className="block rounded-full object-contain"
        />
      </span>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={cn(
              "font-display font-bold tracking-tight",
              dimensions.title,
              isDarkBg ? "text-white" : "text-[#373E98] dark:text-sky-100"
            )}
          >
            Ege&apos;yi Keşfet
          </span>
          {subtitle && (
            <span
              className={cn(
                "font-semibold uppercase tracking-[0.11em]",
                dimensions.subtitle,
                isDarkBg ? "text-sky-100" : "text-sky-600 dark:text-cyan-300"
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
