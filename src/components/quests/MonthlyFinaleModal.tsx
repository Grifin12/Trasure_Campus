"use client";

import * as React from "react";
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Copy,
  Crown,
  Flame,
  FlaskConical,
  Gift,
  GraduationCap,
  HeartPulse,
  Landmark,
  Library,
  MapPin,
  Medal,
  Sparkles,
  Sprout,
  Sun,
  Ticket,
  Trophy,
  Utensils,
  Waves,
  X,
  type LucideIcon,
} from "lucide-react";
import { EgeWave } from "@/components/brand/EgeWave";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useGame } from "@/context/GameContext";
import { cn } from "@/lib/utils";
import type { MonthNumber } from "@/types/quest";

export interface MonthlyFinaleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  month: MonthNumber | null;
  autoTriggered?: boolean;
  onJumpToNextMonth?: (nextMonth: MonthNumber) => void;
  onOpenPassport?: () => void;
}

const FINALE_ICON_MAP: Record<string, LucideIcon> = {
  Compass,
  Utensils,
  BookOpen,
  Waves,
  FlaskConical,
  HeartPulse,
  Sun,
  Library,
  Sprout,
  Landmark,
  GraduationCap,
  Trophy,
  Award,
  Crown,
  Medal,
  Gift,
};

function resolveFinaleIcon(iconName: string): LucideIcon {
  return FINALE_ICON_MAP[iconName] ?? Award;
}

function formatClaimedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface ConfettiSpec {
  left: string;
  delay: string;
  duration: string;
  drift: string;
  rot: string;
  color: string;
  size: string;
}

const CONFETTI_PIECES: readonly ConfettiSpec[] = [
  { left: "6%", delay: "0s", duration: "2.9s", drift: "18px", rot: "210deg", color: "#FCD34D", size: "h-2.5 w-2.5 rounded-sm" },
  { left: "13%", delay: "0.4s", duration: "3.3s", drift: "-14px", rot: "300deg", color: "#BAE6FD", size: "h-2 w-3 rounded-full" },
  { left: "21%", delay: "0.15s", duration: "3.1s", drift: "22px", rot: "180deg", color: "#FFFFFF", size: "h-2 w-2 rounded-sm" },
  { left: "29%", delay: "0.7s", duration: "2.8s", drift: "-20px", rot: "260deg", color: "#6EE7B7", size: "h-2.5 w-1.5 rounded-full" },
  { left: "37%", delay: "0.25s", duration: "3.4s", drift: "12px", rot: "320deg", color: "#FBBF24", size: "h-2.5 w-2.5 rounded-sm" },
  { left: "46%", delay: "0.55s", duration: "3.0s", drift: "-12px", rot: "200deg", color: "#7DD3FC", size: "h-2 w-3 rounded-full" },
  { left: "54%", delay: "0.1s", duration: "3.2s", drift: "24px", rot: "280deg", color: "#FDE68A", size: "h-2 w-2 rounded-sm" },
  { left: "63%", delay: "0.65s", duration: "2.9s", drift: "-18px", rot: "240deg", color: "#FFFFFF", size: "h-2.5 w-1.5 rounded-full" },
  { left: "72%", delay: "0.3s", duration: "3.3s", drift: "15px", rot: "310deg", color: "#6EE7B7", size: "h-2.5 w-2.5 rounded-sm" },
  { left: "80%", delay: "0.8s", duration: "3.1s", drift: "-22px", rot: "190deg", color: "#FCD34D", size: "h-2 w-3 rounded-full" },
  { left: "88%", delay: "0.2s", duration: "2.85s", drift: "16px", rot: "270deg", color: "#BAE6FD", size: "h-2 w-2 rounded-sm" },
  { left: "94%", delay: "0.5s", duration: "3.25s", drift: "-16px", rot: "230deg", color: "#FBBF24", size: "h-2.5 w-2 rounded-full" },
];

export function MonthlyFinaleModal({
  open,
  onOpenChange,
  month,
  autoTriggered = false,
  onJumpToNextMonth,
  onOpenPassport,
}: MonthlyFinaleModalProps) {
  const {
    chapters,
    streakCount,
    nextStreakMilestone,
    monthProgress,
    getMonthlyFinale,
    getClaimedMonthlyFinale,
    claimMonthlyFinale,
    isMonthUnlocked,
    setSelectedMonth,
    points,
    appSettings,
  } = useGame();

  const [justRevealed, setJustRevealed] = React.useState(false);
  const [claimMessage, setClaimMessage] = React.useState<string | null>(null);
  const [claimError, setClaimError] = React.useState<string | null>(null);
  const [copiedCode, setCopiedCode] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setJustRevealed(false);
      setClaimMessage(null);
      setClaimError(null);
      setCopiedCode(false);
    }
  }, [open, month]);

  if (!month) {
    return null;
  }

  const chapter = chapters.find((c) => c.month === month);
  const finale = getMonthlyFinale(month);
  const claimed = getClaimedMonthlyFinale(month);
  const progress = monthProgress(month);
  const FinaleIcon = resolveFinaleIcon(finale.iconName);

  const nextMonth = month < 12 ? ((month + 1) as MonthNumber) : null;
  const nextChapter = nextMonth
    ? chapters.find((c) => c.month === nextMonth)
    : undefined;
  const canJumpToNext = Boolean(nextMonth && isMonthUnlocked(nextMonth));

  const streakPercent =
    nextStreakMilestone > 0
      ? Math.min(100, Math.round((streakCount / nextStreakMilestone) * 100))
      : 100;
  const remainingForStreak = Math.max(0, nextStreakMilestone - streakCount);

  const handleClaimFinale = () => {
    setClaimError(null);
    const result = claimMonthlyFinale(month);
    if (!result.success) {
      setClaimError(result.message);
      return;
    }
    setJustRevealed(true);
    setClaimMessage(result.message);
  };

  const handleCopySerial = async () => {
    if (!claimed?.serialCode) return;
    try {
      await navigator.clipboard.writeText(claimed.serialCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Pano erişimi kısıtlı ortamlarda sessizce yoksay
    }
  };

  const handleGoNextMonth = () => {
    if (!nextMonth || !canJumpToNext) return;
    setSelectedMonth(nextMonth);
    onOpenChange(false);
    onJumpToNextMonth?.(nextMonth);
  };

  const handleViewPassport = () => {
    onOpenChange(false);
    if (onOpenPassport) {
      onOpenPassport();
      return;
    }
    if (typeof document !== "undefined") {
      const passportBtn = document.querySelector<HTMLButtonElement>(
        'button[title="Ege Puanın ve Pasaportun"]'
      );
      passportBtn?.click();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideCloseButton
        className="max-w-xl overflow-y-auto overflow-x-hidden rounded-3xl border-sky-200/90 bg-gradient-to-b from-[#F8FCFF] via-white to-[#FFFDF7] p-0 shadow-[0_28px_70px_-15px_rgba(14,165,233,0.34)] dark:border-cyan-400/20 dark:from-[#07111F] dark:via-[#0A182A] dark:to-[#0C1B2E] dark:shadow-[0_28px_70px_-15px_rgba(34,211,238,0.24)]"
      >
        {/* ======================== EGE ESİNTİSİ / GECE SAHİL KUTLAMA KAHRAMAN ALANI ======================== */}
        <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-[#0EA5E9] via-[#2563EB] to-[#373E98] px-5 pt-5 pb-10 text-white dark:from-[#0A2540] dark:via-[#0F2D52] dark:to-[#1B2559] sm:px-6">
          {/* Parıltılı Konfeti Parçacıkları */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {appSettings.celebrationEffects &&
              CONFETTI_PIECES.map((piece, idx) => (
                <span
                  key={idx}
                  className={cn(
                    "ege-confetti-piece absolute -top-3 opacity-0",
                    piece.size
                  )}
                  style={
                    {
                      left: piece.left,
                      backgroundColor: piece.color,
                      "--confetti-delay": piece.delay,
                      "--confetti-duration": piece.duration,
                      "--confetti-drift": piece.drift,
                      "--confetti-rot": piece.rot,
                    } as React.CSSProperties
                  }
                />
              ))}
            <div className="absolute -top-14 -right-12 h-48 w-48 rounded-full bg-amber-300/20 blur-3xl dark:bg-amber-400/15" />
            <div className="absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-cyan-300/25 blur-3xl dark:bg-cyan-400/20" />
          </div>

          {/* Üst Çubuk & Kapatma */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-white/30 bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-100">
                <Sparkles className="h-3.5 w-3.5 text-amber-200 dark:text-amber-300" />
                {month}. Ay Seri Finali {chapter ? `• ${chapter.name}` : ""}
              </Badge>
              {autoTriggered && (
                <Badge className="border-emerald-200/50 bg-emerald-400/25 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm dark:border-emerald-400/35 dark:bg-emerald-500/20 dark:text-emerald-200">
                  <CheckCircle2 className="h-3 w-3 text-emerald-100 dark:text-emerald-300" />
                  Ay Tamamlandı!
                </Badge>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Kapat"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:hover:bg-cyan-500/30"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Merkez Madalyon / Sandık İkonu */}
          <div className="relative z-10 mt-4 flex flex-col items-center text-center">
            <div className="relative mb-3">
              <div
                className={cn(
                  "ege-seal-glow flex h-20 w-20 items-center justify-center rounded-3xl border-2 shadow-xl",
                  claimed
                    ? "border-amber-200/80 bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-slate-950"
                    : "ege-chest-invite border-amber-200/75 bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 text-white"
                )}
              >
                {claimed ? (
                  <FinaleIcon className="h-10 w-10 text-[#1E2256]" />
                ) : (
                  <Gift className="h-10 w-10 text-white drop-shadow" />
                )}
              </div>

              <span
                aria-hidden="true"
                className="ege-sparkle-float absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/40 bg-white/95 text-amber-500 shadow-sm dark:border-amber-300/40 dark:bg-[#0C1B2E] dark:text-amber-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </span>
            </div>

            <DialogTitle className="font-display text-2xl font-bold leading-tight text-white drop-shadow-sm sm:text-[26px]">
              {claimed ? finale.collectibleTitle : finale.chestTitle}
            </DialogTitle>
            <DialogDescription className="mt-1.5 max-w-md text-xs leading-relaxed text-sky-100 dark:text-cyan-100/90 sm:text-sm">
              {claimed
                ? `${finale.title} • ${finale.subtitle}`
                : `${finale.title} serisini başarıyla tamamladın! ${finale.subtitle}`}
            </DialogDescription>
          </div>

          <EgeWave
            position="bottom"
            variant="subtle"
            className="absolute inset-x-0 bottom-0 opacity-90"
          />
        </div>

        {/* ======================== ETKİLEŞİMLİ İÇERİK ALANI ======================== */}
        <div className="space-y-4 px-5 pt-3 pb-6 sm:px-6">
          {!claimed ? (
            /* -------------------- AŞAMA 1: GİZEMLİ HAZİNEYİ AÇ -------------------- */
            <div className="space-y-4">
              <div className="rounded-3xl border border-amber-200/85 bg-gradient-to-br from-amber-50/90 via-white to-sky-50/80 p-4 shadow-sm dark:border-amber-400/30 dark:bg-gradient-to-br dark:from-[#162238] dark:via-[#0C1B2E] dark:to-[#11243C]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <Crown className="h-4 w-4 text-amber-500 dark:text-amber-300" />
                    Açılmayı Bekleyen Ay Hazinesi
                  </span>
                  <Badge
                    variant="gold"
                    className="border-amber-300/80 bg-amber-100/90 font-bold text-amber-900 dark:border-amber-400/35 dark:bg-amber-500/20 dark:text-amber-200"
                  >
                    +{finale.mysteryChestBonusPoints} Bonus Ege Puan
                  </Badge>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-sky-100 bg-white/95 p-3 dark:border-cyan-400/20 dark:bg-[#0B192C]">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-400">
                      Hatıra Kartı &amp; Mühür
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      {finale.collectibleTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
                      Mühür:{" "}
                      <strong className="text-[#373E98] dark:text-cyan-300">
                        {finale.sealText}
                      </strong>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-amber-100 bg-white/95 p-3 dark:border-amber-400/25 dark:bg-[#0B192C]">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-400">
                      Özel Kampüs Ayrıcalığı
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {finale.campusPerk}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-sky-700 dark:text-cyan-300">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{finale.perkLocation}</span>
                    </p>
                  </div>
                </div>

                {!progress.isCompleted && (
                  <p className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200">
                    Bu ayın hazinesini açabilmek için önce tüm mekan ve fiziksel
                    görevleri tamamlamalısın ({progress.completedSubTasks}/
                    {progress.totalSubTasks}).
                  </p>
                )}

                {claimError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                  >
                    {claimError}
                  </p>
                )}
              </div>

              <Button
                type="button"
                size="lg"
                variant="gold"
                disabled={!progress.isCompleted}
                onClick={handleClaimFinale}
                className="h-12 w-full rounded-2xl text-sm font-bold text-slate-950 shadow-[0_10px_24px_-8px_rgba(245,158,11,0.55)] hover:brightness-105 sm:text-base"
              >
                <Gift className="h-5 w-5" />
                <span>Gizemli Ay Hazinesini Aç &amp; Hatıra Mührünü Bas</span>
                <Sparkles className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            /* -------------------- AŞAMA 2: MÜHÜRLÜ HATIRA KARTI -------------------- */
            <div className="space-y-4">
              {claimMessage && (
                <div
                  role="status"
                  className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 animate-in fade-in-0 slide-in-from-top-1 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                    <span>{claimMessage}</span>
                  </div>
                  <Badge
                    variant="gold"
                    className="shrink-0 font-bold dark:border-amber-400/30 dark:bg-amber-500/20 dark:text-amber-200"
                  >
                    Bakiye: {points} Puan
                  </Badge>
                </div>
              )}

              {/* Holografik Mühürlü Hatıra Kartı */}
              <div className="relative overflow-hidden rounded-3xl border border-amber-200/90 bg-gradient-to-br from-[#FFFDF7] via-[#F0FAFF] to-[#EEF2FF] p-5 shadow-[0_14px_34px_-12px_rgba(245,158,11,0.28)] dark:border-amber-400/30 dark:bg-gradient-to-br dark:from-[#102238] dark:via-[#0D1E34] dark:to-[#171E42] dark:shadow-[0_16px_38px_-12px_rgba(34,211,238,0.2)]">
                {/* Holografik Işık Geçişi */}
                <div
                  aria-hidden="true"
                  className="ege-holo-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/65 to-transparent dark:via-cyan-300/15"
                />

                {/* Kabartmalı Hatıra Mührü Damgası */}
                <div
                  aria-label={`Hatıra Mührü: ${finale.sealText}`}
                  className={cn(
                    "pointer-events-none absolute right-3.5 top-3.5 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 border-dashed border-amber-500/75 bg-amber-50/90 p-1.5 text-center shadow-sm backdrop-blur-sm dark:border-amber-400/65 dark:bg-[#0B192C]/90 sm:right-4 sm:top-4",
                    justRevealed ? "ege-stamp-reveal" : "-rotate-6"
                  )}
                >
                  <span className="text-[8px] font-extrabold uppercase tracking-widest text-amber-700 dark:text-amber-300">
                    EGE HATIRA
                  </span>
                  <span className="mt-0.5 line-clamp-2 font-display text-[10px] font-extrabold leading-tight text-[#373E98] dark:text-cyan-200">
                    {finale.sealText}
                  </span>
                  <span className="mt-0.5 text-[8px] font-bold text-emerald-700 dark:text-emerald-300">
                    MÜHÜRLENDİ
                  </span>
                </div>

                {/* Kart Başlığı */}
                <div className="relative z-10 pr-20 sm:pr-24">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="default"
                      className="border-indigo-200 bg-indigo-50 text-[11px] font-bold text-[#373E98] dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-indigo-200"
                    >
                      {month}. Ay Koleksiyon Kartı
                    </Badge>
                    <Badge
                      variant="gold"
                      className="border-amber-200 bg-amber-100/80 text-[11px] font-bold text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/20 dark:text-amber-200"
                    >
                      +{claimed.bonusPoints} Bonus Puan
                    </Badge>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-sky-50 sm:text-xl">
                    {finale.collectibleTitle}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">
                    {formatClaimedDate(claimed.claimedAt)} tarihinde mühürlendi
                  </p>
                </div>

                {/* Anı Alıntısı */}
                <blockquote className="relative z-10 mt-3.5 rounded-2xl border border-sky-100/90 bg-white/85 px-3.5 py-2.5 text-xs italic leading-relaxed text-slate-700 dark:border-cyan-400/20 dark:bg-[#081424]/80 dark:text-slate-200">
                  &ldquo;{finale.memoryQuote}&rdquo;
                </blockquote>

                {/* Kampüs Ayrıcalığı & Seri Kodu */}
                <div className="relative z-10 mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-amber-200/70 bg-white/90 p-3 dark:border-amber-400/25 dark:bg-[#081424]/85">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                      <Ticket className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                      Kampüs Ayrıcalığı
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100 sm:text-sm">
                      {claimed.campusPerk}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-sky-700 dark:text-cyan-300">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{finale.perkLocation}</span>
                    </p>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-sky-200/80 bg-white/90 p-3 dark:border-cyan-400/25 dark:bg-[#081424]/85">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-sky-700 dark:text-cyan-300">
                        Özel Hatıra Seri Kodu
                      </p>
                      <code className="mt-1 block font-mono text-sm font-extrabold tracking-wider text-[#373E98] dark:text-sky-200">
                        {claimed.serialCode}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopySerial}
                      className="mt-2 inline-flex w-fit items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-sky-100 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-300" />
                          <span>Kopyalandı</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Kodu Kopyala</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================== SERİ (STREAK) İLERLEME ÇUBUĞU ======================== */}
          <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-3.5 dark:border-cyan-400/20 dark:bg-[#11243C]/80">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
                <Flame className="h-4 w-4 text-amber-500 dark:text-amber-300" />
                Kesintisiz Ay Serisi Hedefi
              </span>
              <span className="font-bold text-[#373E98] tabular-nums dark:text-cyan-300">
                {streakCount} / {nextStreakMilestone} Ay
              </span>
            </div>
            <Progress
              value={streakPercent}
              max={100}
              className="mt-2 h-2 bg-sky-100 dark:bg-[#07111F]"
              indicatorClassName="bg-gradient-to-r from-amber-400 via-[#0EA5E9] to-[#373E98] dark:from-amber-400 dark:via-cyan-400 dark:to-sky-400"
            />
            <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              {remainingForStreak === 0
                ? "Tebrikler! Tüm seri dönüm noktalarını tamamladın."
                : `Bir sonraki büyük seri bonusu için ${remainingForStreak} ardışık ay kaldı.`}
            </p>
          </div>

          {/* ======================== ALT AKSİYON BUTONLARI ======================== */}
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleViewPassport}
              className="rounded-2xl border-sky-200 text-[#373E98] hover:bg-sky-50 dark:border-cyan-400/30 dark:bg-[#11243C]/90 dark:text-cyan-200 dark:hover:bg-[#16304F]"
            >
              <Award className="h-4 w-4 text-amber-500 dark:text-amber-300" />
              <span>Pasaport Kasasını Gör</span>
            </Button>

            <div className="flex flex-col gap-2 sm:flex-row">
              {canJumpToNext && nextChapter ? (
                <Button
                  type="button"
                  onClick={handleGoNextMonth}
                  className="rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
                >
                  <span>Sonraki Aya Geç ({nextChapter.name})</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
                >
                  <span>Görevlere Dön</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
