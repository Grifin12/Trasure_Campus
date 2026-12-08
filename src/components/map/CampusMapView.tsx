"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Box,
  Building2,
  CheckCircle2,
  Compass,
  Crosshair,
  Dumbbell,
  ExternalLink,
  Landmark,
  Layers,
  LocateFixed,
  Lock,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  ShoppingBag,
  Sprout,
  Utensils,
  Waves,
} from "lucide-react";
import { useGame } from "@/context/GameContext";
import { CAMPUS_CATEGORIES, getMonthChapter } from "@/data/quests";
import { EgeWave } from "@/components/brand/EgeWave";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
  CampusCategory,
  LocationProgress,
  MonthNumber,
} from "@/types/quest";

const CampusMapInner = dynamic(() => import("./CampusMapInner"), {
  ssr: false,
  loading: () => <MapLoadingSkeleton />,
});

const CampusMap3D = dynamic(() => import("./CampusMap3D"), {
  ssr: false,
  loading: () => <MapLoadingSkeleton />,
});

function MapLoadingSkeleton() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-[#F6FBFF] to-indigo-50/70 px-6 text-center dark:from-[#07111F] dark:via-[#0C1B2E] dark:to-[#11243C]">
      <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white shadow-[0_12px_28px_-8px_rgba(14,165,233,0.45)]">
        <MapPin className="h-8 w-8 animate-bounce" />
        <span className="absolute -inset-2 rounded-3xl border-2 border-sky-300/60 animate-ping dark:border-cyan-400/50" />
      </div>
      <p className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
        Bornova Kampüsü Haritası Yükleniyor...
      </p>
      <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-300">
        Ege 360° kampüs noktaları ve görev durumların haritada hazırlanıyor.
      </p>
    </div>
  );
}

type CategoryFilter = "Tümü" | CampusCategory;

const CATEGORY_ICONS: Record<
  CategoryFilter,
  React.ComponentType<{ className?: string }>
> = {
  Tümü: Layers,
  Fakülteler: Building2,
  Kütüphane: BookOpen,
  Havuz: Waves,
  "Spor Salonu": Dumbbell,
  Yemekhane: Utensils,
  "Satış Noktaları": ShoppingBag,
  "Kültür & Müze": Landmark,
  "Doğa & Yaşam": Sprout,
};

interface GeoToast {
  type: "success" | "info" | "error";
  message: string;
}

export function CampusMapView({
  focusedLocationId,
  onSelectLocation,
}: {
  focusedLocationId?: string | null;
  onSelectLocation?: (month: MonthNumber, locationId: string) => void;
}) {
  const {
    locations,
    allMonthsProgress,
    locationProgress,
    campusSummary,
    setSelectedMonth,
  } = useGame();

  const currentActiveMonth: MonthNumber = useMemo(
    () =>
      (allMonthsProgress.find((m) => !m.isCompleted)?.month ??
        12) as MonthNumber,
    [allMonthsProgress]
  );

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("Tümü");
  const [mapMode, setMapMode] = useState<"2d" | "3d">("2d");
  const [activeFocusId, setActiveFocusId] = useState<string | null>(
    focusedLocationId ?? null
  );
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [recenterNonce, setRecenterNonce] = useState(0);
  const [geoToast, setGeoToast] = useState<GeoToast | null>(null);

  const mapSectionRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((toast: GeoToast) => {
    setGeoToast(toast);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setGeoToast(null);
    }, 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Dışarıdan focusedLocationId geldiğinde ilgili pini göster ve gerekirse filtreyi aç
  useEffect(() => {
    if (!focusedLocationId) return;
    setActiveFocusId(focusedLocationId);
    const target = locations.find((loc) => loc.id === focusedLocationId);
    if (
      target &&
      selectedCategory !== "Tümü" &&
      target.category !== selectedCategory
    ) {
      setSelectedCategory("Tümü");
    }
  }, [focusedLocationId, locations, selectedCategory]);

  const locationProgressMap = useMemo<Record<string, LocationProgress>>(() => {
    const map: Record<string, LocationProgress> = {};
    for (const loc of locations) {
      map[loc.id] = locationProgress(loc.id);
    }
    return map;
  }, [locations, locationProgress]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      Tümü: locations.length,
      Fakülteler: 0,
      Kütüphane: 0,
      Havuz: 0,
      "Spor Salonu": 0,
      Yemekhane: 0,
      "Satış Noktaları": 0,
      "Kültür & Müze": 0,
      "Doğa & Yaşam": 0,
    };
    for (const loc of locations) {
      counts[loc.category] += 1;
    }
    return counts;
  }, [locations]);

  const filteredLocations = useMemo(() => {
    if (selectedCategory === "Tümü") return locations;
    return locations.filter((loc) => loc.category === selectedCategory);
  }, [locations, selectedCategory]);

  const handleLocateUser = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      showToast({
        type: "error",
        message:
          "Tarayıcın konum servisini desteklemiyor. Kampüs merkezini kullanabilirsin.",
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ];
        setUserPosition(coords);
        setIsLocating(false);
        showToast({
          type: "success",
          message: "Konumun haritada işaretlendi!",
        });
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          showToast({
            type: "info",
            message:
              "Konum izni reddedildi. Tarayıcı ayarlarından izin verebilir veya kampüs pinlerini doğrudan keşfedebilirsin.",
          });
        } else {
          showToast({
            type: "error",
            message:
              "Konum şu an alınamadı. Bornova Kampüsü merkez görünümü aktif tutuluyor.",
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 30000,
      }
    );
  }, [showToast]);

  const handleRecenterCampus = useCallback(() => {
    setActiveFocusId(null);
    setRecenterNonce((n) => n + 1);
  }, []);

  const handleFocusFromList = useCallback((locationId: string) => {
    setActiveFocusId(locationId);
    mapSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, []);

  const handleJumpToQuest = useCallback(
    (month: MonthNumber, locationId: string) => {
      if (month > currentActiveMonth) return;
      setSelectedMonth(month);
      onSelectLocation?.(month, locationId);
    },
    [currentActiveMonth, setSelectedMonth, onSelectLocation]
  );

  const filterOptions: CategoryFilter[] = ["Tümü", ...CAMPUS_CATEGORIES];

  return (
    <div className="space-y-4 pb-6 sm:space-y-5">
      {/* Ferah Ege Esintisi Harita Başlık Bandı */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0EA5E9] via-[#2BB5E8] to-[#4338CA] text-white shadow-[0_14px_34px_-12px_rgba(14,165,233,0.35)] dark:border dark:border-cyan-400/20 dark:from-[#0B2340] dark:via-[#123158] dark:to-[#1E1B4B] dark:shadow-[0_14px_38px_-14px_rgba(34,211,238,0.26)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/20 blur-3xl dark:bg-cyan-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 bottom-2 h-36 w-36 rounded-full bg-cyan-200/25 blur-2xl dark:bg-indigo-500/20"
        />

        <div className="relative z-10 px-5 pb-9 pt-5 sm:px-7 sm:pb-11 sm:pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <MapPin className="h-3.5 w-3.5 text-sky-100" />
                <span>Bornova Kampüsü • İnteraktif Keşif Haritası</span>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Kampüs Haritası
              </h2>
              <p className="max-w-xl text-xs leading-relaxed text-sky-50/95 sm:text-sm">
                Bornova Kampüsü’ndeki {campusSummary.totalLocations} görev durağını
                kategorilere göre filtrele, aktif ay bilmecelerini çöz ve Ege 360°
                ile noktaları yakından incele.
              </p>
            </div>

            <a
              href="https://www.ege360.ege.edu.tr/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-2xl border border-white/35 bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white hover:text-[#3B429F] dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:hover:bg-cyan-400/25 dark:hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Ege 360° Sanal Tur</span>
            </a>
          </div>

          {/* Buzlu Cam Özet İstatistik Çipleri */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:max-w-md sm:gap-3">
            <div className="rounded-2xl border border-white/25 bg-white/15 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[10px] font-medium uppercase tracking-wider text-sky-100/90">
                Keşfedilen
              </p>
              <p className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                {campusSummary.completedLocations}
                <span className="text-xs font-medium text-sky-100">
                  /{campusSummary.totalLocations}
                </span>
              </p>
              <p className="text-[10px] text-sky-50/90">Mekan Keşfedildi</p>
            </div>

            <div className="rounded-2xl border border-white/25 bg-white/15 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[10px] font-medium uppercase tracking-wider text-sky-100/90">
                Kilidi Açık
              </p>
              <p className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                {campusSummary.unlockedLocations}
                <span className="text-xs font-medium text-sky-100">
                  /{campusSummary.totalLocations}
                </span>
              </p>
              <p className="text-[10px] text-sky-50/90">Bilmece Çözüldü</p>
            </div>

            <div className="rounded-2xl border border-white/25 bg-white/15 px-3 py-2.5 backdrop-blur-md">
              <p className="text-[10px] font-medium uppercase tracking-wider text-sky-100/90">
                Görevler
              </p>
              <p className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                {campusSummary.completedSubTasks}
                <span className="text-xs font-medium text-sky-100">
                  /{campusSummary.totalSubTasks}
                </span>
              </p>
              <p className="text-[10px] text-sky-50/90">Alt Görev Bitti</p>
            </div>
          </div>
        </div>

        <EgeWave
          position="bottom"
          variant="subtle"
          className="absolute bottom-0 left-0 right-0"
        />
      </section>

      {/* Yatay Kaydırılabilir Renkli Kategori Filtre Çipleri */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filterOptions.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const isSelected = selectedCategory === category;
          const count = categoryCounts[category];

          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all active:scale-95",
                isSelected
                  ? "border-transparent bg-gradient-to-r from-[#0EA5E9] to-[#4338CA] text-white shadow-[0_6px_18px_-6px_rgba(14,165,233,0.55)]"
                  : "border-sky-100 bg-white/95 text-slate-700 shadow-sm hover:border-sky-300 hover:bg-sky-50/80 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95 dark:text-slate-200 dark:hover:border-cyan-400/40 dark:hover:bg-[#11243C]"
              )}
            >
              <Icon
                className={cn(
                  "h-3.5 w-3.5",
                  isSelected ? "text-sky-100" : "text-[#0EA5E9] dark:text-cyan-300"
                )}
              />
              <span>{category}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                  isSelected
                    ? "bg-white/25 text-white"
                    : "bg-sky-50 text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-300"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ferah Renk Açıklaması + Hızlı Konum Kontrolleri */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-3xl border border-sky-100/90 bg-white/95 px-4 py-3 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.18)] backdrop-blur-md dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border-2 border-white bg-indigo-500 shadow-sm ring-1 ring-indigo-300 dark:border-[#0C1B2E] dark:ring-indigo-400/50" />
            <span>Kilitli</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border-2 border-white bg-[#0EA5E9] shadow-[0_0_8px_rgba(14,165,233,0.85)] ring-1 ring-sky-300 dark:border-[#0C1B2E] dark:ring-cyan-400/60" />
            <span>Aktif</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border-2 border-amber-400 bg-emerald-500 shadow-sm" />
            <span>Tamamlandı</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 2D / 3D Segmented Toggle */}
          <div
            role="group"
            aria-label="Harita Görünümü"
            className="inline-flex h-8 items-center rounded-full border border-sky-200/80 bg-sky-50/80 p-0.5 dark:border-cyan-400/25 dark:bg-[#11243C]"
          >
            <button
              type="button"
              onClick={() => setMapMode("2d")}
              aria-pressed={mapMode === "2d"}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-all",
                mapMode === "2d"
                  ? "bg-gradient-to-r from-[#0EA5E9] to-[#4338CA] text-white shadow-sm"
                  : "text-slate-600 hover:text-sky-700 dark:text-slate-300 dark:hover:text-cyan-200"
              )}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>2D</span>
            </button>
            <button
              type="button"
              onClick={() => setMapMode("3d")}
              aria-pressed={mapMode === "3d"}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-semibold transition-all",
                mapMode === "3d"
                  ? "bg-gradient-to-r from-[#0EA5E9] to-[#4338CA] text-white shadow-sm"
                  : "text-slate-600 hover:text-sky-700 dark:text-slate-300 dark:hover:text-cyan-200"
              )}
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D</span>
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLocateUser}
            disabled={isLocating}
            className="h-8 gap-1.5 rounded-full border-sky-200 text-xs text-slate-700 hover:bg-sky-50 dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-slate-200 dark:hover:bg-cyan-500/15"
          >
            <LocateFixed
              className={cn("h-3.5 w-3.5 text-[#0EA5E9] dark:text-cyan-300", isLocating && "animate-spin")}
            />
            <span>{isLocating ? "Alınıyor..." : "Konumumu Göster"}</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleRecenterCampus}
            className="h-8 gap-1.5 rounded-full bg-sky-50 text-xs text-sky-800 hover:bg-sky-100 dark:border dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden xs:inline sm:inline">Kampüs Merkezine Dön</span>
            <span className="sm:hidden">Merkez</span>
          </Button>
        </div>
      </div>

      {mapMode === "3d" && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-cyan-200/80 bg-sky-50/80 px-3.5 py-2 text-[11px] font-medium text-sky-800 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-cyan-200">
          <span className="inline-flex items-center gap-1.5">
            <Box className="h-3.5 w-3.5 shrink-0 text-[#0EA5E9] dark:text-cyan-300" />
            <span>3D Bina Görünümü • Sürükleyerek döndür &amp; eğ</span>
          </span>
          <span className="hidden text-[10px] text-slate-500 dark:text-slate-400 sm:inline">
            Sağ tık veya Ctrl+sürükle ile kamera açısını değiştir
          </span>
        </div>
      )}

      {/* İnteraktif 2D / 3D Harita Alanı */}
      <div
        ref={mapSectionRef}
        className="relative z-0 h-[440px] w-full overflow-hidden rounded-3xl border border-sky-100 bg-sky-50/70 shadow-[0_14px_34px_-14px_rgba(14,165,233,0.22)] dark:border-cyan-400/25 dark:bg-[#07111F] sm:h-[520px]"
      >
        {mapMode === "3d" ? (
          <CampusMap3D
            locations={filteredLocations}
            locationProgressMap={locationProgressMap}
            currentActiveMonth={currentActiveMonth}
            focusedLocationId={activeFocusId}
            userPosition={userPosition}
            recenterNonce={recenterNonce}
            onSelectLocation={handleJumpToQuest}
            onFocusLocation={setActiveFocusId}
            onFallbackTo2D={() => setMapMode("2d")}
          />
        ) : (
          <CampusMapInner
            locations={filteredLocations}
            locationProgressMap={locationProgressMap}
            currentActiveMonth={currentActiveMonth}
            focusedLocationId={activeFocusId}
            userPosition={userPosition}
            recenterNonce={recenterNonce}
            onSelectLocation={handleJumpToQuest}
            onFocusLocation={setActiveFocusId}
          />
        )}

        {/* Konum Bildirim Toast'ı */}
        {geoToast && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "pointer-events-auto absolute bottom-3 left-3 right-3 z-[35] mx-auto flex max-w-md items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-medium shadow-lg backdrop-blur-md transition-all",
              geoToast.type === "success" &&
                "border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-400/35 dark:bg-emerald-950/90 dark:text-emerald-200",
              geoToast.type === "info" &&
                "border-sky-200 bg-white/95 text-slate-800 dark:border-cyan-400/35 dark:bg-[#0C1B2E]/95 dark:text-slate-100",
              geoToast.type === "error" &&
                "border-amber-200 bg-amber-50/95 text-amber-900 dark:border-amber-400/35 dark:bg-amber-950/90 dark:text-amber-200"
            )}
          >
            {geoToast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#0EA5E9] dark:text-cyan-300" />
            )}
            <span className="leading-snug">{geoToast.message}</span>
          </div>
        )}
      </div>

      {/* Filtrelenmiş Kampüs Noktaları Listesi */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
              {selectedCategory === "Tümü"
                ? "Tüm Bornova Kampüsü Noktaları"
                : `${selectedCategory} Noktaları`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Haritada odaklamak veya doğrudan göreve geçmek için bir nokta seç.
            </p>
          </div>
          <Badge
            variant="secondary"
            className="shrink-0 rounded-full border border-sky-200/70 bg-sky-50 text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
          >
            {filteredLocations.length} nokta
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredLocations.map((loc) => {
            const progress = locationProgressMap[loc.id];
            const isFutureMonth = loc.month > currentActiveMonth;
            const isLocked = isFutureMonth || !progress?.riddleSolved;
            const isCompleted = !isFutureMonth && Boolean(progress?.isCompleted);
            const isFocused = activeFocusId === loc.id;
            const completedTasks = isFutureMonth
              ? 0
              : (progress?.completedSubTaskIds.length ?? 0);
            const totalTasks = progress?.totalSubTasks ?? loc.subTasks.length;
            const chapter = getMonthChapter(loc.month);

            return (
              <Card
                key={loc.id}
                className={cn(
                  "group relative overflow-hidden rounded-3xl border border-sky-100/90 bg-white/95 shadow-[0_8px_24px_-12px_rgba(14,165,233,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_rgba(14,165,233,0.24)] dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95",
                  isFocused &&
                    "border-[#0EA5E9] ring-2 ring-sky-300/60 shadow-[0_12px_28px_-10px_rgba(14,165,233,0.35)] dark:border-cyan-400 dark:ring-cyan-400/35",
                  isCompleted &&
                    !isFocused &&
                    "border-emerald-200/80 bg-gradient-to-b from-white to-emerald-50/35 dark:border-emerald-400/30 dark:from-[#0C1B2E] dark:to-emerald-950/35",
                  isFutureMonth &&
                    !isFocused &&
                    "border-slate-200/80 bg-slate-50/75 opacity-90 dark:border-cyan-400/15 dark:bg-[#081526]/85"
                )}
              >
                <CardContent className="flex h-full flex-col justify-between gap-3 p-4 sm:p-5">
                  <div className="space-y-2.5">
                    {/* Üst Satır: Durum İkonu + Kategori & Ay */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={
                            isCompleted
                              ? "success"
                              : isLocked
                                ? "outline"
                                : "turquoise"
                          }
                          className={cn(
                            "rounded-full text-[11px]",
                            isLocked &&
                              !isCompleted &&
                              "border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200",
                            !isLocked &&
                              !isCompleted &&
                              "border-sky-200 bg-sky-100 text-sky-800 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-200"
                          )}
                        >
                          {isCompleted ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Tamamlandı</span>
                            </>
                          ) : isLocked ? (
                            <>
                              <Lock className="h-3 w-3" />
                              <span>{isFutureMonth ? "Gelecek Ay" : "Kilitli"}</span>
                            </>
                          ) : (
                            <>
                              <Compass className="h-3 w-3" />
                              <span>Aktif</span>
                            </>
                          )}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="rounded-full border-sky-100 bg-white text-[11px] text-slate-600 dark:border-cyan-400/20 dark:bg-[#11243C] dark:text-slate-300"
                        >
                          Ay {loc.month} • {chapter.shortName}
                        </Badge>
                      </div>

                      <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                        {loc.category}
                      </span>
                    </div>

                    {/* Mekan Başlığı & Açıklaması */}
                    <div>
                      <h4 className="font-display text-base font-bold leading-snug text-slate-800 dark:text-slate-100">
                        {isFutureMonth
                          ? `Gelecek Ay (Ay ${loc.month}) • Kilitli`
                          : isLocked
                            ? `Kilitli Mekan (Ay ${loc.month})`
                            : loc.name}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-300">
                        {isFutureMonth
                          ? `Bu ${loc.category.toLowerCase()} noktası Ay ${loc.month} bölümüne aittir. Önce aktif ayı tamamlamalısın.`
                          : isLocked
                            ? `Bu ${loc.category.toLowerCase()} durağının adını keşfetmek için Ay ${loc.month} bilmecesini çöz.`
                            : loc.description}
                      </p>
                    </div>

                    {/* Mini Görev İlerlemesi */}
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span>
                        {isFutureMonth
                          ? "Aktif Ay Değil • Kilitli"
                          : isLocked
                            ? "Aşama 1: Bilmece Bekliyor"
                            : isCompleted
                              ? "Tüm saha görevleri tamamlandı"
                              : "Saha görevleri devam ediyor"}
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {isFutureMonth
                          ? "Kilitli"
                          : `${completedTasks}/${totalTasks} görev`}
                      </span>
                    </div>
                  </div>

                  {/* Alt Aksiyonlar */}
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleFocusFromList(loc.id)}
                      className="flex-1 gap-1.5 rounded-2xl border-sky-200/80 text-xs text-slate-700 hover:bg-sky-50 dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-slate-200 dark:hover:bg-cyan-500/15"
                    >
                      <Crosshair className="h-3.5 w-3.5 text-[#0EA5E9] dark:text-cyan-300" />
                      <span>Haritada Göster</span>
                    </Button>
                    {isFutureMonth ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled
                        className="flex-1 gap-1 rounded-2xl border-slate-200 bg-slate-100 text-[11px] text-slate-400 dark:border-cyan-400/15 dark:bg-[#11243C]/60 dark:text-slate-500"
                      >
                        <Lock className="h-3 w-3" />
                        <span className="truncate">Aktif Ay Değil</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant={isCompleted ? "secondary" : "default"}
                        size="sm"
                        onClick={() => handleJumpToQuest(loc.month, loc.id)}
                        className="flex-1 gap-1 rounded-2xl text-xs"
                      >
                        <span>Göreve Git</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
