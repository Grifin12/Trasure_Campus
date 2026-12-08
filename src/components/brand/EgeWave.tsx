import * as React from "react";
import { cn } from "@/lib/utils";

export interface EgeWaveProps {
  position?: "top" | "bottom";
  variant?: "hero" | "banner" | "subtle";
  className?: string;
}

const HEIGHT_CLASS: Record<NonNullable<EgeWaveProps["variant"]>, string> = {
  hero: "h-16 sm:h-24 md:h-28",
  banner: "h-10 sm:h-14",
  subtle: "h-7 sm:h-10",
};

/**
 * Ege esintisini yansıtan ipeksi, yarı saydam gökyüzü mavisi ve turkuaz
 * (#38BDF8, #6ECEEB, #BAE6FD) çok katmanlı SVG dalga dokusu.
 */
export function EgeWave({
  position = "bottom",
  variant = "hero",
  className,
}: EgeWaveProps) {
  const isTop = position === "top";

  const backOpacity = variant === "subtle" ? 0.16 : variant === "banner" ? 0.22 : 0.26;
  const midOpacity = variant === "subtle" ? 0.22 : variant === "banner" ? 0.34 : 0.42;
  const frontFill = variant === "subtle" ? "#FFFFFF" : "#F6FBFF";
  const frontOpacity = variant === "subtle" ? 0.28 : variant === "banner" ? 0.35 : 0.96;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none w-full overflow-hidden leading-none select-none",
        isTop && "rotate-180",
        className
      )}
    >
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className={cn("block w-full", HEIGHT_CLASS[variant])}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Katman 1: Ferah Gökyüzü / Gece Yakamoz Dalga */}
        <path
          d="M0,74 C210,18 420,128 720,80 C1020,34 1230,116 1440,62 L1440,160 L0,160 Z"
          fill="#38BDF8"
          fillOpacity={backOpacity}
          className="dark:fill-[#0EA5E9]"
        />

        {/* Katman 2: Ege Turkuazı / Ay Işığı Yakamoz Dalga */}
        <path
          d="M0,98 C240,150 480,46 760,96 C1040,146 1240,62 1440,94 L1440,160 L0,160 Z"
          fill="#6ECEEB"
          fillOpacity={midOpacity}
          className="dark:fill-[#22D3EE]"
        />

        {/* Katman 3: Yumuşak Deniz Köpüğü / Gece Denizi Geçişi */}
        <path
          d="M0,122 C280,84 540,154 840,118 C1100,86 1280,136 1440,114 L1440,160 L0,160 Z"
          fill={frontFill}
          fillOpacity={frontOpacity}
          className="dark:fill-[#07111F]"
        />
      </svg>
    </div>
  );
}
