"use client";

import * as React from "react";
import {
  Award,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Compass,
  Crown,
  ExternalLink,
  Eye,
  Flame,
  Gift,
  HelpCircle,
  Lightbulb,
  Lock,
  MapPin,
  QrCode,
  Sparkles,
  Ticket,
  Unlock,
  Vote,
  X,
} from "lucide-react";
import { EgeWave } from "@/components/brand/EgeWave";
import { MonthlyFinaleModal } from "@/components/quests/MonthlyFinaleModal";
import { QrGeoVerifierModal } from "@/components/quests/QrGeoVerifierModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/context/GameContext";
import { cn } from "@/lib/utils";
import type {
  CampusCategory,
  CampusLocation,
  MonthNumber,
  SubTask,
  SubTaskCompletionDetail,
  VerificationType,
} from "@/types/quest";

interface CelebrationNotice {
  id: number;
  title: string;
  message: string;
  chips: string[];
}

const VERIFICATION_META: Record<
  VerificationType,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  qr: { label: "QR Kod", icon: QrCode },
  geo: { label: "Konum (GPS)", icon: MapPin },
  action: { label: "Aksiyon", icon: CheckSquare },
  vote: { label: "Oylama", icon: Vote },
};

const CATEGORY_PASTEL: Record<CampusCategory, string> = {
  Fakülteler:
    "border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200",
  Kütüphane:
    "border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-200",
  Havuz:
    "border-cyan-200/80 bg-cyan-50 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-200",
  "Spor Salonu":
    "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200",
  Yemekhane:
    "border-amber-200/80 bg-amber-50 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200",
  "Satış Noktaları":
    "border-violet-200/80 bg-violet-50 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200",
  "Kültür & Müze":
    "border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200",
  "Doğa & Yaşam":
    "border-teal-200/80 bg-teal-50 text-teal-700 dark:border-teal-400/30 dark:bg-teal-500/15 dark:text-teal-200",
};

export function ActiveQuestHub({
  focusedLocationId,
  onInspectOnMap,
  onOpenPassport,
}: {
  focusedLocationId?: string | null;
  onInspectOnMap?: (locationId: string) => void;
  onOpenPassport?: () => void;
}) {
  const {
    activeChapter,
    activeMonthLocations,
    selectedMonth,
    setSelectedMonth,
    chapters,
    locations,
    badges,
    streakCount,
    nextStreakMilestone,
    monthProgress,
    locationProgress,
    allMonthsProgress,
    solveRiddle,
    completeSubTask,
    getMonthlyFinale,
    getClaimedMonthlyFinale,
    isMonthlyFinaleReady,
    unclaimedCompletedMonths,
  } = useGame();

  // Bilmece yerel form state'leri (mekan ID bazlı)
  const [riddleInputs, setRiddleInputs] = React.useState<
    Record<string, string>
  >({});
  const [riddleErrors, setRiddleErrors] = React.useState<
    Record<string, string | null>
  >({});
  const [visibleHints, setVisibleHints] = React.useState<
    Record<string, boolean>
  >({});

  // Aktif doğrulama modalı
  const [verifierTarget, setVerifierTarget] = React.useState<{
    location: CampusLocation;
    subTask: SubTask;
  } | null>(null);

  // Aylık Seri Finali modalı
  const [finaleModalMonth, setFinaleModalMonth] =
    React.useState<MonthNumber | null>(null);
  const [finaleAutoTriggered, setFinaleAutoTriggered] = React.useState(false);
  const [pendingFinaleMonth, setPendingFinaleMonth] =
    React.useState<MonthNumber | null>(null);

  // Kutlama bildirimi
  const [celebration, setCelebration] =
    React.useState<CelebrationNotice | null>(null);

  // Haritadan odaklanılan mekan vurgusu
  const [highlightedLocationId, setHighlightedLocationId] = React.useState<
    string | null
  >(null);

  const cardRefs = React.useRef<Record<string, HTMLDivElement | null>>({});

  // Doğrulama modalı kapandıktan hemen sonra Aylık Seri Finali modalını aç
  React.useEffect(() => {
    if (!verifierTarget && pendingFinaleMonth !== null) {
      const targetMonth = pendingFinaleMonth;
      const timer = setTimeout(() => {
        setFinaleModalMonth(targetMonth);
        setFinaleAutoTriggered(true);
        setPendingFinaleMonth(null);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [verifierTarget, pendingFinaleMonth]);

  const openFinaleModal = (month: MonthNumber, auto = false) => {
    setFinaleAutoTriggered(auto);
    setFinaleModalMonth(month);
  };

  const currentActiveMonth = React.useMemo<MonthNumber>(
    () => allMonthsProgress.find((m) => !m.isCompleted)?.month ?? 12,
    [allMonthsProgress]
  );

  const isSelectedMonthLocked = selectedMonth > currentActiveMonth;

  const currentActiveChapter = React.useMemo(
    () => chapters.find((c) => c.month === currentActiveMonth),
    [chapters, currentActiveMonth]
  );

  // Haritadan gelen focusedLocationId başka aydaysa (ve kilitli değilse) o aya geç ve kartı vurgula
  React.useEffect(() => {
    if (!focusedLocationId) return;

    const targetLoc = locations.find((loc) => loc.id === focusedLocationId);
    if (!targetLoc || targetLoc.month > currentActiveMonth) return;

    if (targetLoc.month !== selectedMonth) {
      setSelectedMonth(targetLoc.month);
    }

    setHighlightedLocationId(focusedLocationId);

    const scrollTimer = setTimeout(() => {
      const node = cardRefs.current[focusedLocationId];
      if (node) {
        node.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 120);

    const clearTimer = setTimeout(() => {
      setHighlightedLocationId((prev) =>
        prev === focusedLocationId ? null : prev
      );
    }, 3200);

    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [
    focusedLocationId,
    locations,
    selectedMonth,
    currentActiveMonth,
    setSelectedMonth,
  ]);

  // Kutlama bildirimini otomatik gizle
  React.useEffect(() => {
    if (!celebration) return;
    const timer = setTimeout(() => {
      setCelebration(null);
    }, 6500);
    return () => clearTimeout(timer);
  }, [celebration]);

  const activeProgress = monthProgress(selectedMonth);
  const selectedMonthFinale = React.useMemo(
    () => getMonthlyFinale(selectedMonth),
    [getMonthlyFinale, selectedMonth]
  );
  const selectedMonthClaimed = getClaimedMonthlyFinale(selectedMonth);
  const otherUnclaimedMonths = React.useMemo(
    () => unclaimedCompletedMonths.filter((m) => m !== selectedMonth),
    [unclaimedCompletedMonths, selectedMonth]
  );

  const activeMonthBadge = React.useMemo(
    () => badges.find((b) => b.id === activeChapter.badgeId),
    [badges, activeChapter.badgeId]
  );

  const monthProgressMap = React.useMemo(() => {
    const map = new Map<MonthNumber, boolean>();
    for (const mp of allMonthsProgress) {
      map.set(mp.month, mp.isCompleted);
    }
    return map;
  }, [allMonthsProgress]);

  const showCelebration = (
    title: string,
    message: string,
    chips: string[]
  ) => {
    setCelebration({
      id: Date.now(),
      title,
      message,
      chips,
    });
  };

  const handleRiddleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
    location: CampusLocation
  ) => {
    event.preventDefault();
    if (location.month > currentActiveMonth) return;
    const answerText = riddleInputs[location.id] ?? "";
    if (!answerText.trim()) {
      setRiddleErrors((prev) => ({
        ...prev,
        [location.id]:
          "Lütfen bir seçenek seç veya cevabını yazarak onayla.",
      }));
      return;
    }

    const result = solveRiddle(location.id, answerText);
    if (!result.success) {
      setRiddleErrors((prev) => ({
        ...prev,
        [location.id]: result.message,
      }));
      return;
    }

    setRiddleErrors((prev) => ({ ...prev, [location.id]: null }));
    if (result.pointsAwarded > 0) {
      showCelebration(
        "Mekan Kilidi Açıldı!",
        `${location.name} keşfedildi! Şimdi Aşama 2 fiziksel görevlerini tamamlayabilirsin.`,
        [`+${result.pointsAwarded} Ege Puan`]
      );
    }
  };

  const handleSubTaskVerified = (
    details?: Partial<Omit<SubTaskCompletionDetail, "completedAt">>
  ) => {
    if (!verifierTarget) return;
    const { location, subTask } = verifierTarget;
    const result = completeSubTask(location.id, subTask.id, details);

    if (!result.success || result.alreadyCompleted) return;

    if (result.monthCompleted) {
      setPendingFinaleMonth(result.monthCompleted);
      return;
    }

    const chips: string[] = [];
    if (result.pointsAwarded > 0) {
      chips.push(`+${result.pointsAwarded} Ege Puan`);
    }
    if (result.streakBonusAwarded && result.streakBonusAwarded > 0) {
      const milestoneLabel = result.streakMilestone
        ? `${result.streakMilestone} Ay Seri Bonusu`
        : "Seri Bonusu";
      chips.push(`+${result.streakBonusAwarded} ${milestoneLabel}`);
    }

    showCelebration(
      "Fiziksel Görev Tamamlandı!",
      result.message,
      chips
    );
  };

  const showFinaleForSelected = !isSelectedMonthLocked && activeProgress.isCompleted;
  const showOtherUnclaimedBar =
    !showFinaleForSelected && otherUnclaimedMonths.length > 0;

  return (
    <div className="space-y-4">
      {/* ======================== CANLI EGE ESİNTİSİ / GECE SAHİL KAHRAMAN BANNER ======================== */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0EA5E9] via-[#2BB5E8] to-[#4338CA] text-white shadow-[0_14px_34px_-12px_rgba(14,165,233,0.4)] dark:border dark:border-cyan-400/20 dark:from-[#0A2540] dark:via-[#0E3156] dark:to-[#1C2258] dark:shadow-[0_16px_38px_-12px_rgba(34,211,238,0.22)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full bg-white/20 blur-3xl dark:bg-cyan-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-cyan-200/25 blur-3xl dark:bg-indigo-400/20"
        />

        <div className="relative z-10 p-5 pb-8 sm:p-6 sm:pb-10">
          {/* Üst Etiketler & Seri Göstergesi */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-white/30 bg-white/20 px-3 py-1 font-bold text-white backdrop-blur-sm dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-100">
                <Compass className="h-3.5 w-3.5 text-cyan-100 dark:text-cyan-300" />
                {activeChapter.month}. Ay • {activeChapter.name}
              </Badge>
              <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white/95 backdrop-blur-sm dark:border-cyan-400/25 dark:bg-white/10">
                {activeChapter.season}
              </span>
              {activeProgress.isCompleted && (
                <Badge className="border-emerald-200/60 bg-emerald-400/25 px-2.5 py-0.5 font-bold text-white backdrop-blur-sm dark:border-emerald-400/35 dark:bg-emerald-500/20 dark:text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-100 dark:text-emerald-300" />
                  Tamamlandı
                </Badge>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/60 bg-amber-400/25 px-3 py-1 text-xs font-bold text-amber-50 backdrop-blur-sm dark:border-amber-400/35 dark:bg-amber-500/20 dark:text-amber-200">
              <Flame className="h-3.5 w-3.5 text-amber-200 dark:text-amber-300" />
              <span>
                {streakCount}/{nextStreakMilestone} Ay Seri
              </span>
            </div>
          </div>

          {/* Tema Başlığı, Açıklama ve Birleşik Rozet/Bonus Çipi */}
          <div className="mt-3.5">
            <h1 className="font-display text-2xl font-bold leading-tight text-white drop-shadow-sm sm:text-3xl">
              {isSelectedMonthLocked
                ? `${activeChapter.name} Ayı Kilitli`
                : activeChapter.themeTitle}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-sky-50/95 dark:text-cyan-100/90">
              {isSelectedMonthLocked
                ? "Bu ayın soruları henüz açılmadı. Önce aktif ayı tamamlayın."
                : activeChapter.themeDescription}
            </p>

            <div className="mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-amber-200/45 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
              <Award className="h-3.5 w-3.5 text-amber-200 dark:text-amber-300" />
              <span>
                {activeMonthBadge && !isSelectedMonthLocked
                  ? `${activeMonthBadge.title} • `
                  : ""}
                Ay Tamamlama Bonusu +{activeChapter.bonusPoints} Puan
              </span>
            </div>
          </div>

          {/* Ay İlerleme Çubuğu */}
          <div className="mt-4 space-y-1.5 rounded-2xl border border-white/25 bg-white/15 p-3 backdrop-blur-md dark:border-cyan-400/20 dark:bg-[#07111F]/45">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-white">
                {activeProgress.completedLocations}/
                {activeProgress.totalLocations} Mekan •{" "}
                {activeProgress.completedSubTasks}/
                {activeProgress.totalSubTasks} Fiziksel Görev
              </span>
              <span className="font-bold text-white tabular-nums">
                %{activeProgress.percent} • {activeProgress.earnedPoints}/
                {activeProgress.maxPoints} Puan
              </span>
            </div>
            <Progress
              value={activeProgress.percent}
              max={100}
              className="h-2 bg-white/25 dark:bg-white/15"
              indicatorClassName="bg-gradient-to-r from-white via-cyan-100 to-amber-200 dark:from-cyan-300 dark:via-sky-300 dark:to-amber-300"
            />
          </div>

          {/* Hızlı 12 Ay Seçici Şeridi (Gelecek Aylar Kilitli) */}
          <div className="mt-3.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {chapters.map((chapter) => {
                const isSelected = chapter.month === selectedMonth;
                const isDone = Boolean(monthProgressMap.get(chapter.month));
                const isLocked = chapter.month > currentActiveMonth;
                const isFinaleReady = isMonthlyFinaleReady(chapter.month);
                return (
                  <button
                    key={chapter.month}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      if (!isLocked) {
                        setSelectedMonth(chapter.month);
                      }
                    }}
                    aria-pressed={isSelected}
                    aria-disabled={isLocked}
                    title={
                      isLocked
                        ? `${chapter.name} ayı henüz kilitli — önce aktif ayı tamamla`
                        : isFinaleReady
                          ? `${chapter.name} ayı tamamlandı — Ay Finali Hazinesi açılmayı bekliyor!`
                          : `${chapter.name} ayı görevleri`
                    }
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                      isLocked
                        ? "cursor-not-allowed border border-white/15 bg-white/10 text-white/45 opacity-75"
                        : isSelected
                          ? "bg-white text-sky-700 shadow-sm dark:bg-cyan-300 dark:text-[#07111F]"
                          : isFinaleReady
                            ? "border border-amber-200/80 bg-amber-400/30 text-white hover:bg-amber-400/40 dark:border-amber-400/45 dark:bg-amber-500/25 dark:text-amber-100"
                            : isDone
                              ? "border border-emerald-200/50 bg-emerald-400/25 text-white hover:bg-emerald-400/35 dark:border-emerald-400/35 dark:bg-emerald-500/20"
                              : "border border-white/25 bg-white/15 text-white/95 hover:bg-white/25 dark:border-cyan-400/20 dark:bg-white/10"
                    )}
                  >
                    <span>{chapter.shortName}</span>
                    {isLocked ? (
                      <Lock className="h-3 w-3 text-white/50" />
                    ) : isFinaleReady ? (
                      <Gift
                        className={cn(
                          "h-3.5 w-3.5",
                          isSelected
                            ? "text-amber-500 dark:text-amber-700"
                            : "text-amber-200 dark:text-amber-300"
                        )}
                      />
                    ) : isDone ? (
                      <CheckCircle2
                        className={cn(
                          "h-3.5 w-3.5",
                          isSelected
                            ? "text-emerald-600 dark:text-emerald-800"
                            : "text-emerald-200 dark:text-emerald-300"
                        )}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* İpeksi Yarı Saydam Alt Dalga */}
        <EgeWave
          position="bottom"
          variant="subtle"
          className="absolute inset-x-0 bottom-0 opacity-90"
        />
      </section>

      {/* ======================== TEKİL KISA BİLDİRİM (BİLMECE / GÖREV GERİ BİLDİRİMİ) ======================== */}
      {celebration && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/90 via-sky-50/60 to-white px-4 py-2.5 text-slate-800 shadow-sm animate-in fade-in-0 slide-in-from-top-1 dark:border-emerald-400/30 dark:from-emerald-500/15 dark:via-[#0E223A] dark:to-[#0C1B2E] dark:text-slate-100"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                {celebration.title}
              </p>
              <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                {celebration.message}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {celebration.chips.slice(0, 2).map((chip) => (
              <Badge
                key={chip}
                variant="gold"
                className="hidden border-amber-200 bg-amber-100/80 text-[11px] font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300 sm:inline-flex"
              >
                {chip}
              </Badge>
            ))}
            <button
              type="button"
              onClick={() => setCelebration(null)}
              aria-label="Bildirimi kapat"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#11243C] dark:hover:text-cyan-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ======================== TEKİL AY FİNALİ AKSİYON ÇUBUĞU ======================== */}
      {showFinaleForSelected ? (
        <section
          aria-label="Ay Finali Özel Hazinesi"
          className={cn(
            "rounded-2xl border px-4 py-3 transition-all",
            selectedMonthClaimed
              ? "border-sky-200/90 bg-gradient-to-r from-[#F0FAFF] via-white to-[#FFFBEB] dark:border-cyan-400/25 dark:from-[#0C1B2E] dark:via-[#0F243D] dark:to-[#17213B]"
              : "border-amber-300/90 bg-gradient-to-r from-amber-50 via-[#FFFDF7] to-sky-50 shadow-[0_8px_24px_-12px_rgba(245,158,11,0.3)] dark:border-amber-400/35 dark:from-[#1A2136] dark:via-[#112238] dark:to-[#0C1B2E] dark:shadow-[0_10px_28px_-12px_rgba(251,191,36,0.22)]"
          )}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm",
                  selectedMonthClaimed
                    ? "bg-gradient-to-br from-[#0EA5E9] to-[#373E98] text-white"
                    : "ege-chest-invite bg-gradient-to-br from-amber-400 to-amber-500 text-white"
                )}
              >
                {selectedMonthClaimed ? (
                  <Crown className="h-5 w-5 text-amber-200" />
                ) : (
                  <Gift className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    {selectedMonthClaimed
                      ? selectedMonthFinale.collectibleTitle
                      : selectedMonthFinale.chestTitle}
                  </span>
                  {selectedMonthClaimed ? (
                    <Badge
                      variant="success"
                      className="px-2 py-0 text-[10px] font-bold dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    >
                      Mühürlendi • +{selectedMonthClaimed.bonusPoints} Puan
                    </Badge>
                  ) : (
                    <Badge
                      variant="gold"
                      className="px-2 py-0 text-[10px] font-bold dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
                    >
                      +{selectedMonthFinale.mysteryChestBonusPoints} Bonus Puan
                    </Badge>
                  )}
                </div>
                <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                  {selectedMonthClaimed
                    ? `${selectedMonthClaimed.campusPerk} • Kod: ${selectedMonthClaimed.serialCode}`
                    : `${selectedMonthFinale.title} — ${selectedMonthFinale.campusPerk}`}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {otherUnclaimedMonths.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => openFinaleModal(otherUnclaimedMonths[0], false)}
                  className="rounded-xl text-xs font-semibold text-amber-700 hover:bg-amber-100/70 dark:text-amber-300 dark:hover:bg-amber-500/15"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>{otherUnclaimedMonths[0]}. Ay Hazinesi</span>
                </Button>
              )}
              {selectedMonthClaimed ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openFinaleModal(selectedMonth, false)}
                  className="rounded-xl border-sky-200 bg-white font-bold text-[#373E98] hover:bg-sky-50 dark:border-cyan-400/30 dark:bg-[#11243C] dark:text-cyan-200 dark:hover:bg-[#16304F]"
                >
                  <Ticket className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                  <span>Hatıra Kartını Aç</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="gold"
                  onClick={() => openFinaleModal(selectedMonth, false)}
                  className="rounded-xl font-bold text-slate-950"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>Hazineyi Aç &amp; Mührü Bas</span>
                </Button>
              )}
            </div>
          </div>
        </section>
      ) : showOtherUnclaimedBar ? (
        <section
          aria-label="Açılmayı bekleyen ay finali hazinesi"
          className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 via-[#FFFDF7] to-sky-50 px-4 py-3 shadow-[0_8px_22px_-12px_rgba(245,158,11,0.28)] dark:border-amber-400/35 dark:from-[#1A2136] dark:via-[#112238] dark:to-[#0C1B2E] dark:shadow-[0_10px_28px_-12px_rgba(251,191,36,0.22)]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="ege-chest-invite flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-sm">
                <Gift className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-slate-900 dark:text-amber-100">
                  Açılmayı Bekleyen Ay Hazinen Var!
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {otherUnclaimedMonths
                    .map((m) => {
                      const ch = chapters.find((c) => c.month === m);
                      return ch ? `${ch.name} (${m}. Ay)` : `${m}. Ay`;
                    })
                    .join(", ")}{" "}
                  final sandığı seni bekliyor.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              {otherUnclaimedMonths.map((m) => {
                const ch = chapters.find((c) => c.month === m);
                return (
                  <Button
                    key={m}
                    type="button"
                    size="sm"
                    variant="gold"
                    onClick={() => openFinaleModal(m, false)}
                    className="rounded-xl font-bold text-slate-950"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {ch ? `${ch.name} Hazinesini Aç` : `${m}. Ayı Aç`}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ======================== AYIN GÖREV KARTLARI ======================== */}
      {isSelectedMonthLocked ? (
        <Card className="rounded-3xl border-sky-100/90 bg-white/95 shadow-[0_10px_30px_-12px_rgba(14,165,233,0.14)] dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
          <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-400/25">
              <Lock className="h-7 w-7" />
            </div>
            <Badge
              variant="secondary"
              className="mb-2 border border-sky-200/80 bg-sky-50 text-sky-700 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
            >
              {activeChapter.month}. Ay • {activeChapter.name} Kilitli
            </Badge>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
              Bu ayın soruları henüz açılmadı.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-300">
              Diğer ayların bilmeceleri ve mekan görevleri kilitlidir. Önce
              aktif ayı tamamlayın.
            </p>
            <Button
              type="button"
              size="lg"
              onClick={() => setSelectedMonth(currentActiveMonth)}
              className="mt-6 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
            >
              <Compass className="h-4 w-4 text-cyan-100" />
              <span>
                Aktif Aya Dön (
                {currentActiveChapter
                  ? `${currentActiveChapter.month}. Ay • ${currentActiveChapter.name}`
                  : `${currentActiveMonth}. Ay`}
                )
              </span>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 px-0.5 pt-1">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-sky-50 sm:text-xl">
                {activeChapter.name} Ayı Görev Noktaları
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300 sm:text-sm">
                {selectedMonth < currentActiveMonth
                  ? "Bu ayın tüm mekanlarını ve fiziksel görevlerini başarıyla tamamladın."
                  : "Önce bilmeceyi çözerek mekanın kilidini aç, ardından fiziksel görevleri tamamla."}
              </p>
            </div>
            <Badge
              variant="outline"
              className="shrink-0 border-sky-200 bg-white text-sky-700 dark:border-cyan-400/25 dark:bg-[#0C1B2E] dark:text-cyan-200"
            >
              {activeMonthLocations.length} Durak
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {activeMonthLocations.map((location, index) => {
              const progress = locationProgress(location.id);
              const isUnlocked = progress.riddleSolved;
              const isCompleted = progress.isCompleted;
              const isHighlighted = highlightedLocationId === location.id;
              const inputValue = riddleInputs[location.id] ?? "";
              const errorMsg = riddleErrors[location.id] ?? null;
              const hintVisible = Boolean(visibleHints[location.id]);
              const categoryClass =
                CATEGORY_PASTEL[location.category] ??
                "border-sky-200 bg-sky-50 text-sky-700";

              return (
                <div
                  key={location.id}
                  ref={(el) => {
                    cardRefs.current[location.id] = el;
                  }}
                  className="scroll-mt-24"
                >
                  <Card
                    className={cn(
                      "overflow-hidden rounded-3xl border-sky-100/90 bg-white/95 shadow-[0_10px_30px_-12px_rgba(14,165,233,0.14)] transition-all duration-300 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95 dark:shadow-[0_12px_34px_-12px_rgba(34,211,238,0.16)]",
                      isHighlighted &&
                        "ring-2 ring-sky-400 ring-offset-2 shadow-[0_0_28px_-4px_rgba(14,165,233,0.4)] dark:ring-cyan-400 dark:ring-offset-[#07111F]",
                      isCompleted &&
                        "border-emerald-200/90 dark:border-emerald-400/30"
                    )}
                  >
                    {/* ==================== AŞAMA 1: BİLMECE (KİLİTLİ) ==================== */}
                    {!isUnlocked ? (
                      <>
                        <CardHeader className="border-b border-sky-100/80 bg-gradient-to-r from-sky-50/75 via-white to-indigo-50/55 px-5 py-4 dark:border-cyan-400/15 dark:from-[#10233A] dark:via-[#0D1E34] dark:to-[#161F44]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className="border-indigo-200 bg-indigo-50 text-[11px] font-bold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                                <Lock className="h-3 w-3 text-indigo-500 dark:text-indigo-300" />
                                Aşama 1/2 • +{location.riddle.points} Ege Puan
                              </Badge>
                              <Badge
                                className={cn(
                                  "text-[11px] font-semibold",
                                  categoryClass
                                )}
                              >
                                {location.category}
                              </Badge>
                            </div>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 dark:bg-[#11243C] dark:text-slate-300">
                              Durak #{index + 1}
                            </span>
                          </div>

                          <CardTitle className="mt-2 text-lg text-slate-900 dark:text-sky-50 sm:text-xl">
                            Soruyu Çöz ve Mekanı Bul
                          </CardTitle>
                          <CardDescription className="text-slate-600 dark:text-slate-300">
                            Doğru cevabı bularak kampüs mekanının kilidini aç ve{" "}
                            <strong className="text-sky-700 dark:text-cyan-300">
                              +{location.riddle.points} Ege Puan
                            </strong>{" "}
                            kazan.
                          </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-3.5 px-5 py-4">
                          {/* Oyunlaştırılmış Bilmece Sorusu Kutusu */}
                          <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/90 to-indigo-50/60 p-4 dark:border-cyan-400/20 dark:from-[#11243C]/90 dark:to-[#152042]">
                            <div className="flex items-start gap-2.5">
                              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm ring-1 ring-sky-100 dark:bg-[#0B192C] dark:text-cyan-300 dark:ring-cyan-400/25">
                                <HelpCircle className="h-4 w-4" />
                              </div>
                              <p className="text-sm font-semibold leading-relaxed text-slate-800 dark:text-slate-100 sm:text-base">
                                &ldquo;{location.riddle.question}&rdquo;
                              </p>
                            </div>

                            {/* Açılır İpucu */}
                            <div className="mt-3 flex flex-col items-start gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setVisibleHints((prev) => ({
                                    ...prev,
                                    [location.id]: !prev[location.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-amber-50 dark:border-amber-400/30 dark:bg-[#0B192C] dark:text-amber-200 dark:hover:bg-amber-500/15"
                              >
                                <Lightbulb className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                                {hintVisible ? "İpucunu Gizle" : "İpucu Göster"}
                              </button>

                              {hintVisible && (
                                <div className="w-full rounded-2xl border border-amber-200/80 bg-amber-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950 animate-in fade-in-0 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-100">
                                  <strong>İpucu:</strong> {location.riddle.hint}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Dokunsal Seçenek Çipleri */}
                          <div className="space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-400">
                              Hızlı Seçenekler (veya aşağıya yaz)
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {location.riddle.choices.map((choice) => {
                                const isPicked = inputValue === choice;
                                return (
                                  <button
                                    key={choice}
                                    type="button"
                                    onClick={() => {
                                      setRiddleInputs((prev) => ({
                                        ...prev,
                                        [location.id]: choice,
                                      }));
                                      if (errorMsg) {
                                        setRiddleErrors((prev) => ({
                                          ...prev,
                                          [location.id]: null,
                                        }));
                                      }
                                    }}
                                    aria-pressed={isPicked}
                                    className={cn(
                                      "rounded-full border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm",
                                      isPicked
                                        ? "border-transparent bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] text-white shadow-sm"
                                        : "border-sky-200/80 bg-white text-slate-700 hover:border-sky-400 hover:bg-sky-50/70 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-slate-200 dark:hover:border-cyan-400/45 dark:hover:bg-[#16304F]"
                                    )}
                                  >
                                    {choice}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Serbest Metin Cevap Formu */}
                          <form
                            onSubmit={(e) => handleRiddleSubmit(e, location)}
                            className="space-y-2.5"
                          >
                            <div className="flex flex-col gap-2 sm:flex-row">
                              <Input
                                type="text"
                                placeholder="Tahminini yaz veya yukarıdan seç..."
                                value={inputValue}
                                onChange={(e) => {
                                  setRiddleInputs((prev) => ({
                                    ...prev,
                                    [location.id]: e.target.value,
                                  }));
                                  if (errorMsg) {
                                    setRiddleErrors((prev) => ({
                                      ...prev,
                                      [location.id]: null,
                                    }));
                                  }
                                }}
                                aria-label="Mekan bilmecesi cevabı"
                                className="flex-1 rounded-2xl"
                              />
                              <Button
                                type="submit"
                                size="lg"
                                className="h-11 shrink-0 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105 sm:px-6"
                              >
                                <span>Cevabı Onayla</span>
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>

                            {errorMsg && (
                              <p
                                role="alert"
                                className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                              >
                                {errorMsg}
                              </p>
                            )}
                          </form>
                        </CardContent>
                      </>
                    ) : (
                      /* ==================== AŞAMA 2: MEKAN AÇIK & FİZİKSEL GÖREVLER ==================== */
                      <>
                        <CardHeader
                          className={cn(
                            "border-b px-5 py-4",
                            isCompleted
                              ? "border-emerald-100 bg-gradient-to-r from-emerald-50/75 via-teal-50/40 to-white dark:border-emerald-400/20 dark:from-emerald-500/15 dark:via-[#0D2236] dark:to-[#0C1B2E]"
                              : "border-sky-100 bg-gradient-to-r from-sky-50/80 via-cyan-50/45 to-white dark:border-cyan-400/15 dark:from-[#10233A] dark:via-[#0D1E34] dark:to-[#0C1B2E]"
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {isCompleted ? (
                                <Badge
                                  variant="success"
                                  className="border-emerald-200 bg-emerald-50 text-[11px] font-bold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
                                  Mekan Tamamlandı
                                </Badge>
                              ) : (
                                <Badge className="border-sky-200 bg-sky-100/80 text-[11px] font-bold text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200">
                                  <Unlock className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                                  Aşama 2/2 •{" "}
                                  {progress.completedSubTaskIds.length}/
                                  {progress.totalSubTasks} Görev
                                </Badge>
                              )}
                              <Badge
                                className={cn(
                                  "text-[11px] font-semibold",
                                  categoryClass
                                )}
                              >
                                {location.category}
                              </Badge>
                            </div>

                            <Badge
                              variant="gold"
                              className="border-amber-200 bg-amber-50 text-[11px] font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
                            >
                              <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />
                              Bilmece +{location.riddle.points}
                            </Badge>
                          </div>

                          <CardTitle className="mt-2 text-lg text-slate-900 dark:text-sky-50 sm:text-xl">
                            {location.name}
                          </CardTitle>
                          <CardDescription className="text-slate-600 dark:text-slate-300">
                            {location.description}
                          </CardDescription>

                          {/* 360° Önizleme & Haritada Gör Butonları */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="rounded-full border-sky-200 bg-white text-slate-700 hover:bg-sky-50 hover:text-sky-800 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-cyan-200 dark:hover:bg-[#16304F]"
                            >
                              <a
                                href={location.ege360Url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Eye className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                                <span>Ege 360° Önizle</span>
                                <ExternalLink className="h-3 w-3 opacity-70" />
                              </a>
                            </Button>

                            {onInspectOnMap && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => onInspectOnMap(location.id)}
                                className="rounded-full bg-sky-100/80 font-semibold text-sky-800 hover:bg-sky-200/75 dark:bg-cyan-500/20 dark:text-cyan-200 dark:hover:bg-cyan-500/30"
                              >
                                <MapPin className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                                <span>Haritada Gör</span>
                              </Button>
                            )}
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-3.5 px-5 py-4">
                          {/* Ege 360° Bilgi Notu */}
                          <div className="rounded-2xl border border-sky-100 bg-sky-50/50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 dark:border-cyan-400/20 dark:bg-[#11243C]/80 dark:text-slate-300">
                            <span className="font-bold text-sky-800 dark:text-cyan-300">
                              {location.ege360Label}:
                            </span>{" "}
                            {location.previewFact}
                          </div>

                          {/* Fiziksel Görev Checklist */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Fiziksel Görevler
                              </h3>
                              <span className="text-xs font-semibold text-slate-400 tabular-nums dark:text-slate-400">
                                {progress.completedSubTaskIds.length}/
                                {progress.totalSubTasks} tamamlandı
                              </span>
                            </div>

                            <div className="space-y-2">
                              {location.subTasks.map((subTask) => {
                                const isDone =
                                  progress.completedSubTaskIds.includes(
                                    subTask.id
                                  );
                                const completionDetail =
                                  progress.subTaskDetails[subTask.id];
                                const verMeta =
                                  VERIFICATION_META[subTask.verificationType];
                                const VerIcon = verMeta.icon;

                                return (
                                  <div
                                    key={subTask.id}
                                    className={cn(
                                      "flex flex-col gap-3 rounded-2xl border p-3 transition-colors sm:flex-row sm:items-center sm:justify-between",
                                      isDone
                                        ? "border-emerald-200/80 bg-emerald-50/65 dark:border-emerald-400/30 dark:bg-emerald-500/12"
                                        : "border-sky-100 bg-white hover:border-sky-300 dark:border-cyan-400/20 dark:bg-[#11243C]/85 dark:hover:border-cyan-400/40"
                                    )}
                                  >
                                    <div className="flex items-start gap-3">
                                      <div
                                        className={cn(
                                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                                          isDone
                                            ? "bg-emerald-500 text-white shadow-sm"
                                            : "bg-sky-50 text-sky-600 ring-1 ring-sky-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-400/25"
                                        )}
                                      >
                                        {isDone ? (
                                          <CheckCircle2 className="h-5 w-5" />
                                        ) : (
                                          <VerIcon className="h-4 w-4" />
                                        )}
                                      </div>

                                      <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <p
                                            className={cn(
                                              "text-sm font-bold",
                                              isDone
                                                ? "text-emerald-900 dark:text-emerald-200"
                                                : "text-slate-900 dark:text-slate-100"
                                            )}
                                          >
                                            {subTask.title}
                                          </p>
                                          <Badge
                                            variant={
                                              isDone ? "success" : "secondary"
                                            }
                                            className={cn(
                                              "px-2 py-0 text-[10px]",
                                              isDone
                                                ? "dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200"
                                                : "border-sky-200/70 bg-sky-50 text-sky-700 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
                                            )}
                                          >
                                            {verMeta.label}
                                          </Badge>
                                          <Badge
                                            variant="gold"
                                            className="border-amber-200/80 bg-amber-50 px-2 py-0 text-[10px] font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
                                          >
                                            +{subTask.points} Puan
                                          </Badge>
                                        </div>

                                        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-300">
                                          {subTask.description}
                                        </p>

                                        {isDone && completionDetail && (
                                          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                                            {completionDetail.votedOption
                                              ? `Seçilen oy: ${completionDetail.votedOption}`
                                              : completionDetail.scannedCode
                                                ? `Doğrulanan QR: ${completionDetail.scannedCode}`
                                                : completionDetail.barcode
                                                  ? `Barkod: ${completionDetail.barcode}`
                                                  : completionDetail.note ??
                                                    "Başarıyla doğrulandı"}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <div className="shrink-0 sm:pl-2">
                                      {isDone ? (
                                        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-400/30 dark:bg-[#0B192C] dark:text-emerald-300">
                                          <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-300" />
                                          Tamamlandı
                                        </div>
                                      ) : (
                                        <Button
                                          type="button"
                                          size="sm"
                                          onClick={() =>
                                            setVerifierTarget({
                                              location,
                                              subTask,
                                            })
                                          }
                                          className="w-full rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-semibold text-white shadow-sm hover:brightness-105 sm:w-auto"
                                        >
                                          <VerIcon className="h-3.5 w-3.5 text-cyan-100" />
                                          Doğrula / Tamamla
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </CardContent>
                      </>
                    )}
                  </Card>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ======================== QR / GPS / AKSİYON / OYLAMA MODALI ======================== */}
      <QrGeoVerifierModal
        open={!isSelectedMonthLocked && Boolean(verifierTarget)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setVerifierTarget(null);
          }
        }}
        location={verifierTarget?.location ?? null}
        subTask={verifierTarget?.subTask ?? null}
        onComplete={handleSubTaskVerified}
      />

      {/* ======================== AYLIK SERİ FİNALİ MODALI ======================== */}
      <MonthlyFinaleModal
        open={finaleModalMonth !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setFinaleModalMonth(null);
            setFinaleAutoTriggered(false);
          }
        }}
        month={finaleModalMonth}
        autoTriggered={finaleAutoTriggered}
        onOpenPassport={onOpenPassport}
      />
    </div>
  );
}
