"use client";

import * as React from "react";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { EgeLogo } from "@/components/brand/EgeLogo";
import { EgeWave } from "@/components/brand/EgeWave";
import { CampusChatView } from "@/components/chat/CampusChatView";
import { AppShell, type AppTab } from "@/components/layout/AppShell";
import { CampusMapView } from "@/components/map/CampusMapView";
import { LeaderboardPassportView } from "@/components/passport/LeaderboardPassportView";
import { ActiveQuestHub } from "@/components/quests/ActiveQuestHub";
import { useGame } from "@/context/GameContext";
import type { MonthNumber } from "@/types/quest";

export default function HomePage() {
  const { isHydrated, isAuthenticated, setSelectedMonth } = useGame();
  const [activeTab, setActiveTab] = React.useState<AppTab>("quests");
  const [focusedLocationId, setFocusedLocationId] = React.useState<string | null>(
    null
  );

  const handleTabChange = React.useCallback((nextTab: AppTab) => {
    setActiveTab(nextTab);
    if (nextTab === "chat" || nextTab === "passport") {
      setFocusedLocationId(null);
    }
  }, []);

  const handleInspectOnMap = React.useCallback((locationId: string) => {
    setFocusedLocationId(locationId);
    setActiveTab("map");
  }, []);

  const handleSelectMapLocation = React.useCallback(
    (month: MonthNumber, locationId: string) => {
      setSelectedMonth(month);
      setFocusedLocationId(locationId);
      setActiveTab("quests");
    },
    [setSelectedMonth]
  );

  if (!isHydrated) {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#E0F5FE] via-[#F7FCFF] to-[#EEF2FF] px-6 text-slate-800 dark:from-[#06101E] dark:via-[#07111F] dark:to-[#0C1B2E] dark:text-slate-100">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-300/25 blur-3xl dark:bg-cyan-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-8 h-64 w-64 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-500/15"
        />

        <div className="relative z-10 flex flex-col items-center text-center">
          <EgeLogo
            variant="light"
            size="lg"
            subtitle="EGE ÜNİVERSİTESİ • BORNOVA KAMPÜSÜ"
          />
          <div className="mt-6 flex items-center gap-2.5 rounded-full border border-sky-200/80 bg-white/85 px-5 py-2.5 text-sm font-semibold text-sky-800 shadow-[0_8px_24px_-8px_rgba(14,165,233,0.22)] backdrop-blur-md dark:border-cyan-400/25 dark:bg-[#0C1B2E]/90 dark:text-cyan-200 dark:shadow-[0_10px_28px_-8px_rgba(34,211,238,0.22)]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-sky-500 dark:bg-cyan-400" />
            <span>Ege&apos;yi Keşfet yükleniyor...</span>
          </div>
        </div>

        <EgeWave
          position="bottom"
          variant="subtle"
          className="absolute bottom-0 left-0 right-0"
        />
      </main>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <AppShell activeTab={activeTab} onTabChange={handleTabChange}>
      {activeTab === "quests" && (
        <ActiveQuestHub
          focusedLocationId={focusedLocationId}
          onInspectOnMap={handleInspectOnMap}
        />
      )}

      {activeTab === "map" && (
        <CampusMapView
          focusedLocationId={focusedLocationId}
          onSelectLocation={handleSelectMapLocation}
        />
      )}

      {activeTab === "chat" && <CampusChatView />}

      {activeTab === "passport" && <LeaderboardPassportView />}
    </AppShell>
  );
}
