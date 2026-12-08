"use client";

import * as React from "react";
import {
  Award,
  Coins,
  Compass,
  GraduationCap,
  MapPin,
  MessageCircle,
  Moon,
  Settings,
  Sun,
} from "lucide-react";
import { EgeLogo } from "@/components/brand/EgeLogo";
import { SettingsModal } from "@/components/settings/SettingsModal";
import { useGame } from "@/context/GameContext";
import { cn } from "@/lib/utils";

export type AppTab = "quests" | "map" | "passport" | "chat";

interface NavItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "quests", label: "Görevler", icon: Compass },
  { id: "map", label: "Harita", icon: MapPin },
  { id: "passport", label: "Pasaport", icon: Award },
  { id: "chat", label: "Sohbet", icon: MessageCircle },
] as const;

export function AppShell({
  activeTab,
  onTabChange,
  children,
}: {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  children: React.ReactNode;
}) {
  const { user, points, appSettings, updateAppSettings } = useGame();
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const isDark = appSettings.theme === "dark";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background text-foreground">
      {/* Ferah Buzlu Beyaz / Gece Sahil Sabit Üst Uygulama Çubuğu */}
      <header className="sticky top-0 z-40 w-full border-b border-sky-100/80 bg-white/85 text-slate-800 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(14,165,233,0.15)] dark:border-cyan-400/15 dark:bg-[#081526]/90 dark:text-slate-100 dark:shadow-[0_6px_24px_-10px_rgba(34,211,238,0.18)] pt-safe">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-2 px-3.5 sm:px-6">
          {/* Sol: Modern Ege'yi Keşfet Logosu */}
          <button
            type="button"
            onClick={() => onTabChange("quests")}
            className="flex shrink-0 items-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            aria-label="Ana görev ekranına dön"
          >
            <EgeLogo
              variant="light"
              size="sm"
              subtitle="BORNOVA KAMPÜSÜ"
            />
          </button>

          {/* Orta: Masaüstü & Tablet Ferah Sekme Navigasyonu */}
          <nav
            aria-label="Ana Menü"
            className="hidden shrink-0 items-center gap-1 rounded-2xl border border-slate-100 bg-slate-50/80 p-1 dark:border-cyan-400/15 dark:bg-[#0C1B2E]/90 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 lg:px-3 lg:text-sm",
                    isActive
                      ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70 shadow-sm dark:bg-cyan-500/15 dark:text-cyan-200 dark:ring-cyan-400/30"
                      : "text-slate-600 hover:bg-sky-50/60 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-[#11243C] dark:hover:text-cyan-200"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isActive
                        ? "text-sky-600 dark:text-cyan-300"
                        : "text-slate-400 dark:text-slate-400"
                    )}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Sağ: Fakülte Rozeti, Güneşli Ege Puanı, Tema & Ayarlar */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user?.faculty && (
              <div
                title={user.faculty}
                className="hidden max-w-[132px] items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/75 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200 xl:inline-flex"
              >
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
                <span className="truncate">{user.faculty}</span>
              </div>
            )}

            {/* Güneşli Amber Ege Puan Göstergesi */}
            <button
              type="button"
              onClick={() => onTabChange("passport")}
              title="Ege Puanın ve Pasaportun"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25 sm:text-sm"
            >
              <Coins className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-300" />
              <span className="tabular-nums text-amber-900 dark:text-amber-200">
                {points}
              </span>
              <span className="hidden whitespace-nowrap text-[11px] font-semibold text-amber-700/90 dark:text-amber-300/90 sm:inline">
                Ege Puan
              </span>
            </button>

            {/* Segmentli Gündüz / Gece Sahil Tema Kapsülü */}
            <div
              role="group"
              aria-label="Tema seçimi"
              className="inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full border border-sky-200/80 bg-slate-100/85 p-0.5 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95"
            >
              <button
                type="button"
                onClick={() => {
                  if (isDark) updateAppSettings({ theme: "light" });
                }}
                aria-pressed={!isDark}
                aria-label="Gündüz Sahil teması"
                title="Gündüz Sahil"
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 xl:px-2.5",
                  !isDark
                    ? "bg-white text-amber-700 shadow-sm ring-1 ring-amber-200/80"
                    : "text-slate-400 hover:text-cyan-200"
                )}
              >
                <Sun
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    !isDark ? "text-amber-500" : "text-slate-400"
                  )}
                />
                <span className="hidden xl:inline">Gündüz</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isDark) updateAppSettings({ theme: "dark" });
                }}
                aria-pressed={isDark}
                aria-label="Gece Sahil teması"
                title="Gece Sahil"
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 xl:px-2.5",
                  isDark
                    ? "bg-[#152D4A] text-cyan-200 shadow-sm ring-1 ring-cyan-400/35"
                    : "text-slate-500 hover:text-[#373E98]"
                )}
              >
                <Moon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    isDark ? "text-cyan-300" : "text-slate-500"
                  )}
                />
                <span className="hidden xl:inline">Gece</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Ayarlar ve tercihler"
              title="Ayarlar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 text-slate-600 transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-cyan-400/20 dark:bg-[#11243C]/90 dark:text-slate-200 dark:hover:border-cyan-400/40 dark:hover:bg-[#152D4A] dark:hover:text-cyan-200"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Ana İçerik Alanı */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-3.5 pt-4 pb-28 sm:px-6 sm:pt-6 md:pb-12">
        {children}
      </main>

      {/* Ferah Yarı Saydam Mobil Alt Navigasyon Çubuğu (4 Sekme, PWA Safe Area) */}
      <nav
        aria-label="Mobil Alt Menü"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-sky-100/90 bg-white/90 backdrop-blur-xl shadow-[0_-8px_28px_-10px_rgba(14,165,233,0.16)] dark:border-cyan-400/15 dark:bg-[#081526]/92 dark:shadow-[0_-10px_30px_-10px_rgba(7,17,31,0.85)] pb-safe md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-0.5 px-1.5 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 py-1.5 text-[10px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:text-[11px]",
                  isActive
                    ? "bg-sky-50/95 text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-200"
                    : "text-slate-500 hover:bg-sky-50/50 hover:text-sky-700 dark:text-slate-400 dark:hover:bg-[#11243C] dark:hover:text-cyan-200"
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] shadow-[0_1px_6px_rgba(14,165,233,0.45)] dark:from-cyan-300 dark:to-sky-400 dark:shadow-[0_1px_8px_rgba(34,211,238,0.55)]"
                  />
                )}
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-transform",
                    isActive
                      ? "scale-105 text-sky-600 dark:text-cyan-300"
                      : "text-slate-400 dark:text-slate-400"
                  )}
                />
                <span className="truncate whitespace-nowrap leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
