"use client";

import * as React from "react";
import {
  Award,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Coins,
  Compass,
  Copy,
  Crown,
  Database,
  Dumbbell,
  Flame,
  FlaskConical,
  Gift,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  History,
  Landmark,
  Library,
  Lock,
  MapPin,
  Medal,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Sun,
  Ticket,
  Trophy,
  Unlock,
  Users,
  Utensils,
  Waves,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { EgeLogo } from "@/components/brand/EgeLogo";
import { EgeWave } from "@/components/brand/EgeWave";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGame } from "@/context/GameContext";
import { MONTH_CHAPTERS } from "@/data/quests";
import { cn } from "@/lib/utils";
import type {
  BadgeDefinition,
  MonthNumber,
  MonthSpecialFinale,
  PointTransaction,
  PointTransactionType,
} from "@/types/quest";

const ICON_MAP: Record<string, LucideIcon> = {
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
  Flame,
  Zap,
  Award,
  Crown,
  ShoppingBag,
  Coffee,
  Dumbbell,
  Gift,
};

function resolveIcon(name: string, fallback: LucideIcon = Award): LucideIcon {
  return ICON_MAP[name] ?? fallback;
}

function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "EG";
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase("tr-TR");
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toLocaleUpperCase("tr-TR");
}

function formatTurkishDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatNumber(n: number): string {
  return n.toLocaleString("tr-TR");
}

type PassportTab = "muhurler" | "oduller" | "siralama" | "gecmis";
type LeaderboardToggle = "students" | "faculties";
type HistoryFilter = "all" | "riddle" | "subtask" | "bonus" | "reward_redeem";

interface TransactionVisual {
  label: string;
  icon: LucideIcon;
  badgeVariant: "default" | "secondary" | "turquoise" | "gold" | "success" | "outline";
  iconBg: string;
  iconColor: string;
}

function getTransactionVisual(type: PointTransactionType): TransactionVisual {
  switch (type) {
    case "riddle":
      return {
        label: "Bilmece",
        icon: HelpCircle,
        badgeVariant: "secondary",
        iconBg: "bg-sky-100/90 dark:bg-cyan-500/15",
        iconColor: "text-sky-700 dark:text-cyan-300",
      };
    case "subtask":
      return {
        label: "Fiziksel Görev",
        icon: CheckCircle2,
        badgeVariant: "success",
        iconBg: "bg-emerald-100/80 dark:bg-emerald-500/15",
        iconColor: "text-emerald-700 dark:text-emerald-300",
      };
    case "month_bonus":
      return {
        label: "Ay Tamamlama Bonusu",
        icon: Trophy,
        badgeVariant: "gold",
        iconBg: "bg-amber-100/90 dark:bg-amber-500/15",
        iconColor: "text-amber-700 dark:text-amber-300",
      };
    case "streak_bonus":
      return {
        label: "Seri Bonusu",
        icon: Flame,
        badgeVariant: "gold",
        iconBg: "bg-amber-100/90 dark:bg-amber-500/15",
        iconColor: "text-amber-700 dark:text-amber-300",
      };
    case "monthly_finale":
      return {
        label: "Ay Finali Hazinesi",
        icon: Sparkles,
        badgeVariant: "gold",
        iconBg: "bg-amber-100/90 dark:bg-amber-500/15",
        iconColor: "text-amber-700 dark:text-amber-300",
      };
    case "reward_redeem":
      return {
        label: "Ödül Kullanımı",
        icon: Gift,
        badgeVariant: "outline",
        iconBg: "bg-indigo-100/80 dark:bg-indigo-500/15",
        iconColor: "text-indigo-700 dark:text-indigo-200",
      };
  }
}

export function LeaderboardPassportView() {
  const {
    user,
    gameState,
    points,
    totalEarnedPoints,
    redeemReward,
    levelInfo,
    streakCount,
    nextStreakMilestone,
    unlockedBadges,
    facultyStandings,
    studentLeaderboard,
    campusSummary,
    rewards,
    badges,
    monthlyFinales,
    claimedFinalesCount,
    unclaimedCompletedMonths,
    claimMonthlyFinale,
    getClaimedMonthlyFinale,
    isMonthlyFinaleReady,
    allMonthsProgress,
    storageMode,
  } = useGame();

  const [activeTab, setActiveTab] = React.useState<PassportTab>("muhurler");
  const [leaderboardToggle, setLeaderboardToggle] =
    React.useState<LeaderboardToggle>("students");
  const [historyFilter, setHistoryFilter] = React.useState<HistoryFilter>("all");
  const [selectedStreakBadgeId, setSelectedStreakBadgeId] = React.useState<string | null>(
    null
  );
  const [selectedFinaleMonth, setSelectedFinaleMonth] =
    React.useState<MonthNumber | null>(null);
  const [justClaimedMonth, setJustClaimedMonth] =
    React.useState<MonthNumber | null>(null);

  const [statusBanner, setStatusBanner] = React.useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  // Reward redemption & clipboard state
  const [rewardFeedback, setRewardFeedback] = React.useState<{
    success: boolean;
    message: string;
    voucherCode?: string;
  } | null>(null);
  const [copiedVoucherId, setCopiedVoucherId] = React.useState<string | null>(null);

  const unlockedBadgeIds = React.useMemo(
    () => new Set(unlockedBadges.map((b) => b.id)),
    [unlockedBadges]
  );

  const monthlyBadgeByMonth = React.useMemo(() => {
    const map = new Map<MonthNumber, BadgeDefinition>();
    for (const badge of badges) {
      if (badge.kind === "monthly" && badge.month) {
        map.set(badge.month, badge);
      }
    }
    return map;
  }, [badges]);

  const streakBadges = React.useMemo(
    () =>
      badges
        .filter((b) => b.kind === "streak")
        .sort((a, b) => (a.streakMilestone ?? 0) - (b.streakMilestone ?? 0)),
    [badges]
  );

  const selectedStreakBadge: BadgeDefinition | null = React.useMemo(() => {
    if (!selectedStreakBadgeId) return null;
    return streakBadges.find((b) => b.id === selectedStreakBadgeId) ?? null;
  }, [selectedStreakBadgeId, streakBadges]);

  const sortedMonthlyFinales = React.useMemo<MonthSpecialFinale[]>(() => {
    return [...monthlyFinales].sort((a, b) => a.month - b.month);
  }, [monthlyFinales]);

  const monthProgressMap = React.useMemo(() => {
    const map = new Map<
      MonthNumber,
      {
        percent: number;
        isCompleted: boolean;
        completedLocations: number;
        totalLocations: number;
        completedSubTasks: number;
        totalSubTasks: number;
      }
    >();
    for (const item of allMonthsProgress) {
      map.set(item.month, {
        percent: item.percent,
        isCompleted: item.isCompleted,
        completedLocations: item.completedLocations,
        totalLocations: item.totalLocations,
        completedSubTasks: item.completedSubTasks,
        totalSubTasks: item.totalSubTasks,
      });
    }
    return map;
  }, [allMonthsProgress]);

  const selectedFinale: MonthSpecialFinale | null = React.useMemo(() => {
    if (!selectedFinaleMonth) return null;
    return (
      sortedMonthlyFinales.find((f) => f.month === selectedFinaleMonth) ?? null
    );
  }, [selectedFinaleMonth, sortedMonthlyFinales]);

  const sortedTransactions = React.useMemo<PointTransaction[]>(() => {
    return [...gameState.transactions].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [gameState.transactions]);

  const filteredTransactions = React.useMemo(() => {
    if (historyFilter === "all") return sortedTransactions;
    if (historyFilter === "bonus") {
      return sortedTransactions.filter(
        (tx) =>
          tx.type === "month_bonus" ||
          tx.type === "streak_bonus" ||
          tx.type === "monthly_finale"
      );
    }
    return sortedTransactions.filter((tx) => tx.type === historyFilter);
  }, [sortedTransactions, historyFilter]);

  const sortedClaimedRewards = React.useMemo(() => {
    return [...gameState.claimedRewards].sort(
      (a, b) => new Date(b.claimedAt).getTime() - new Date(a.claimedAt).getTime()
    );
  }, [gameState.claimedRewards]);

  const topFacultyPoints = facultyStandings[0]?.points ?? 1;
  const userFacultyStanding = facultyStandings.find((f) => f.isUserFaculty);
  const currentUserEntry = studentLeaderboard.find((s) => s.isCurrentUser);
  const currentUserRank = currentUserEntry
    ? studentLeaderboard.findIndex((s) => s.id === currentUserEntry.id) + 1
    : null;

  const totalSpentPoints = Math.max(0, totalEarnedPoints - points);

  const handleRedeem = (rewardId: string) => {
    const result = redeemReward(rewardId);
    setRewardFeedback({
      success: result.success,
      message: result.message,
      voucherCode: result.claimedReward?.voucherCode,
    });
  };

  const handleClaimFinale = (month: MonthNumber) => {
    const result = claimMonthlyFinale(month);
    if (result.success) {
      setJustClaimedMonth(month);
      setSelectedFinaleMonth(month);
      setStatusBanner({
        tone: "success",
        text: result.message,
      });
    } else {
      setStatusBanner({
        tone: "error",
        text: result.message,
      });
    }
  };

  const handleCopyVoucher = async (id: string, code: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedVoucherId(id);
      window.setTimeout(() => {
        setCopiedVoucherId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      setCopiedVoucherId(id);
      window.setTimeout(() => {
        setCopiedVoucherId((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

  const displayName = user?.fullName ?? "Egeli Kaşif";
  const displayEmail = user?.email ?? "ogrenci@ogrenci.ege.edu.tr";
  const displayFaculty = user?.faculty ?? "Mühendislik Fakültesi";
  const initials = getInitials(displayName);
  const topThreeStudents = studentLeaderboard.slice(0, 3);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 pb-6">
      {/* ==================== 1. COMPACT EXPLORER IDENTITY CARD ==================== */}
      <section
        aria-label="Ege Pasaportu Profil Kartı"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0EA5E9] via-[#29A8E0] to-[#4338CA] text-white shadow-[0_14px_34px_-14px_rgba(14,165,233,0.42)] dark:border dark:border-cyan-400/20 dark:from-[#0B2340] dark:via-[#123158] dark:to-[#1E1B4B] dark:shadow-[0_14px_38px_-14px_rgba(34,211,238,0.28)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-14 h-48 w-48 rounded-full bg-white/20 blur-3xl dark:bg-cyan-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 bottom-4 h-36 w-36 rounded-full bg-cyan-200/25 blur-3xl dark:bg-indigo-500/20"
        />

        <div className="relative z-10 p-4 sm:p-6">
          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <EgeLogo
                variant="dark"
                showText={false}
                size="sm"
                className="shrink-0"
              />
              <div>
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-100">
                  Ege Üniversitesi • Dijital Pasaport
                </p>
                <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                  Ege Pasaportu
                </h1>
              </div>
            </div>

            <Badge className="h-7 rounded-full border-white/30 bg-white/15 px-3 text-[11px] font-semibold text-white backdrop-blur-md dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200">
              <Database className="h-3 w-3 text-sky-100 dark:text-cyan-300" />
              <span>{storageMode === "supabase" ? "Supabase" : "Yerel Mod"}</span>
            </Badge>
          </div>

          {/* Identity + Streak Row */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white/60 bg-white/20 font-display text-lg font-bold text-white shadow-sm backdrop-blur-md dark:border-cyan-300/40 dark:bg-white/10">
                {initials}
                <span
                  title={`Seviye ${levelInfo.level}`}
                  className="absolute -bottom-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#29A8E0] bg-white px-1 font-display text-[10px] font-bold text-indigo-700 shadow-sm dark:border-[#123158] dark:bg-[#081526] dark:text-cyan-200"
                >
                  S{levelInfo.level}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="truncate font-display text-base font-bold text-white sm:text-lg">
                    {displayName}
                  </h2>
                  {user?.isDemo && (
                    <Badge className="border-white/35 bg-white/20 px-2 py-0 text-[10px] font-semibold text-white backdrop-blur-sm">
                      Demo
                    </Badge>
                  )}
                  {currentUserRank && (
                    <Badge className="border-white/35 bg-white/20 px-2 py-0 text-[10px] font-semibold text-white backdrop-blur-sm">
                      #{currentUserRank}
                    </Badge>
                  )}
                </div>
                <p className="truncate text-xs text-sky-100">{displayEmail}</p>
                <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-sky-50">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-sky-200" />
                  <span className="truncate">{displayFaculty}</span>
                </div>
              </div>
            </div>

            {/* Compact Consecutive Streak Pill */}
            <div className="flex items-center gap-2.5 self-start rounded-2xl border border-amber-200/60 bg-amber-400/20 px-3.5 py-2 backdrop-blur-md sm:self-center">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-white shadow-sm">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-100">
                  Ardışık Seri
                </p>
                <p className="font-display text-base font-bold leading-tight text-white">
                  {streakCount} Ay{" "}
                  <span className="text-xs font-medium text-amber-100">
                    / {nextStreakMilestone} Ay
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Level XP Bar + 3 Compact Stat Pills */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="rounded-2xl border border-white/25 bg-white/15 p-3 backdrop-blur-md md:col-span-6">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                  <span className="font-display font-bold text-white">
                    Seviye {levelInfo.level} • {levelInfo.title}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-sky-100">
                  {levelInfo.nextLevelPoints !== null
                    ? `${formatNumber(levelInfo.pointsToNextLevel)} EP kaldı`
                    : "Maksimum!"}
                </span>
              </div>
              <Progress
                value={levelInfo.progressPercent}
                max={100}
                className="mt-2 h-2 bg-white/25"
                indicatorClassName="bg-gradient-to-r from-white via-sky-100 to-amber-200"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 md:col-span-6">
              <div className="rounded-2xl border border-white/25 bg-white/15 px-3 py-2 backdrop-blur-md">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-sky-100">
                  <Coins className="h-3 w-3 shrink-0 text-amber-200" />
                  <span className="truncate">Bakiye</span>
                </div>
                <p className="mt-0.5 font-display text-base font-bold text-white sm:text-lg">
                  {formatNumber(points)}{" "}
                  <span className="text-[10px] font-semibold text-sky-100">EP</span>
                </p>
              </div>

              <div className="rounded-2xl border border-white/25 bg-white/15 px-3 py-2 backdrop-blur-md">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-sky-100">
                  <Trophy className="h-3 w-3 shrink-0 text-amber-200" />
                  <span className="truncate">Toplam</span>
                </div>
                <p className="mt-0.5 font-display text-base font-bold text-white sm:text-lg">
                  {formatNumber(totalEarnedPoints)}{" "}
                  <span className="text-[10px] font-semibold text-sky-100">EP</span>
                </p>
              </div>

              <div className="rounded-2xl border border-white/25 bg-white/15 px-3 py-2 backdrop-blur-md">
                <div className="flex items-center gap-1 text-[10px] font-semibold text-sky-100">
                  <MapPin className="h-3 w-3 shrink-0 text-emerald-200" />
                  <span className="truncate">Keşif</span>
                </div>
                <p className="mt-0.5 font-display text-base font-bold text-white sm:text-lg">
                  {campusSummary.completedLocations}
                  <span className="text-xs font-medium text-sky-100">
                    /{campusSummary.totalLocations}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <EgeWave
          position="bottom"
          variant="subtle"
          className="relative z-0 -mt-3 opacity-90"
        />
      </section>

      {/* Status Notification Banner */}
      {statusBanner && (
        <div
          role="status"
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-sm shadow-sm",
            statusBanner.tone === "success"
              ? "border-sky-200 bg-sky-50/90 text-sky-900 dark:border-cyan-400/30 dark:bg-[#11243C]/95 dark:text-sky-100"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/35 dark:bg-rose-950/60 dark:text-rose-200"
          )}
        >
          <div className="flex items-center gap-2 text-xs font-medium sm:text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600 dark:text-cyan-300" />
            <span>{statusBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs font-semibold text-sky-700 hover:text-sky-900 dark:text-cyan-300 dark:hover:text-cyan-100"
          >
            Kapat
          </button>
        </div>
      )}

      {/* ==================== 2. FOUR CLEAN SUB-TABS ==================== */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as PassportTab)}
        className="w-full"
      >
        <TabsList className="grid h-auto w-full grid-cols-4 gap-1 rounded-2xl border border-sky-100/90 bg-sky-50/85 p-1.5 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/90">
          <TabsTrigger
            value="muhurler"
            className="min-w-0 gap-1.5 px-2 py-2 text-xs sm:px-3 sm:text-sm"
          >
            <Award className="h-4 w-4 shrink-0" />
            <span className="truncate">Mühürler</span>
            {unclaimedCompletedMonths.length > 0 && (
              <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-slate-900">
                {unclaimedCompletedMonths.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="oduller"
            className="min-w-0 gap-1.5 px-2 py-2 text-xs sm:px-3 sm:text-sm"
          >
            <Gift className="h-4 w-4 shrink-0" />
            <span className="truncate">Ödüller</span>
          </TabsTrigger>
          <TabsTrigger
            value="siralama"
            className="min-w-0 gap-1.5 px-2 py-2 text-xs sm:px-3 sm:text-sm"
          >
            <Trophy className="h-4 w-4 shrink-0" />
            <span className="truncate">Sıralama</span>
          </TabsTrigger>
          <TabsTrigger
            value="gecmis"
            className="min-w-0 gap-1.5 px-2 py-2 text-xs sm:px-3 sm:text-sm"
          >
            <History className="h-4 w-4 shrink-0" />
            <span className="truncate">Geçmiş</span>
          </TabsTrigger>
        </TabsList>

        {/* -------------------- TAB 1: MÜHÜRLER (UNIFIED 12-MONTH VAULT + STREAK STRIP) -------------------- */}
        <TabsContent value="muhurler" className="space-y-4">
          {/* Quick Unclaimed Treasure CTA */}
          {unclaimedCompletedMonths.length > 0 && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300/90 bg-gradient-to-r from-amber-50 via-white to-sky-50/90 p-3.5 shadow-sm dark:border-amber-400/35 dark:from-amber-500/15 dark:via-[#0C1B2E] dark:to-cyan-500/10 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="ege-chest-invite flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm">
                  <Gift className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                    {unclaimedCompletedMonths.length} Aylık Seri Hazinesi Açılmaya Hazır!
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {unclaimedCompletedMonths
                      .map(
                        (m) =>
                          MONTH_CHAPTERS.find((c) => c.month === m)?.name ?? `${m}. Ay`
                      )
                      .join(", ")}{" "}
                    mührünü basıp bonus Ege Puanını hemen alabilirsin.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="gold"
                size="sm"
                onClick={() => handleClaimFinale(unclaimedCompletedMonths[0])}
                className="shrink-0 rounded-full px-4 text-xs shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>İlk Hazineni Aç</span>
              </Button>
            </div>
          )}

          {/* Unified 12-Month Grid */}
          <Card className="rounded-3xl border-sky-100/90 bg-white/95 shadow-[0_10px_28px_-14px_rgba(14,165,233,0.16)] dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95 dark:shadow-[0_12px_34px_-12px_rgba(34,211,238,0.16)]">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base text-slate-800 dark:text-slate-100 sm:text-lg">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <span>Aylık Mühürler &amp; Hatıra Kartları</span>
                  </CardTitle>
                  <CardDescription className="mt-1 dark:text-slate-300">
                    Bir aya dokunarak aylık rozetini, hatıra kartını ve özel kampüs ayrıcalığını incele veya hazır hazineyi aç.
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="gold" className="rounded-full text-xs">
                    <Sparkles className="h-3 w-3" />
                    <span>{claimedFinalesCount}/12 Mühür</span>
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-sky-100/80 text-xs text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
                  >
                    {unlockedBadges.length}/{badges.length} Rozet
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {sortedMonthlyFinales.map((finale) => {
                  const chapter = MONTH_CHAPTERS.find((c) => c.month === finale.month);
                  const monthBadge = monthlyBadgeByMonth.get(finale.month);
                  const claimed = getClaimedMonthlyFinale(finale.month);
                  const isReady = isMonthlyFinaleReady(finale.month);
                  const monthProg = monthProgressMap.get(finale.month);
                  const IconComp = resolveIcon(
                    monthBadge?.iconName ?? finale.iconName,
                    Compass
                  );
                  const monthCode =
                    finale.month < 10 ? `0${finale.month}` : `${finale.month}`;

                  return (
                    <button
                      key={finale.month}
                      type="button"
                      onClick={() => {
                        setJustClaimedMonth(null);
                        setSelectedFinaleMonth(finale.month);
                      }}
                      className={cn(
                        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]",
                        claimed
                          ? "border-amber-300/90 bg-gradient-to-br from-sky-50/85 via-white to-amber-50/75 shadow-sm hover:-translate-y-0.5 hover:shadow-md dark:border-amber-400/40 dark:from-[#10253F] dark:via-[#0C1B2E] dark:to-amber-950/35 dark:hover:border-amber-300/60"
                          : isReady
                            ? "ege-seal-glow border-2 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-sky-50 hover:-translate-y-0.5 dark:border-amber-400/70 dark:from-amber-950/45 dark:via-[#0C1B2E] dark:to-cyan-950/40"
                            : "border-dashed border-sky-200/85 bg-[#F5FAFE] text-slate-500 hover:border-sky-300 hover:bg-sky-50/70 dark:border-cyan-400/20 dark:bg-[#11243C]/70 dark:text-slate-300 dark:hover:border-cyan-400/35 dark:hover:bg-[#11243C]"
                      )}
                    >
                      {claimed && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                        >
                          <div className="ege-holo-sweep absolute -inset-y-6 w-16 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-65 dark:via-cyan-200/20" />
                        </div>
                      )}

                      <div className="relative z-10 flex items-start justify-between gap-2">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                            claimed
                              ? "text-white shadow-sm"
                              : isReady
                                ? "ege-chest-invite bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm"
                                : "bg-sky-100/75 text-slate-400 dark:bg-cyan-500/15 dark:text-slate-400"
                          )}
                          style={
                            claimed
                              ? {
                                  background: `linear-gradient(135deg, ${finale.themeColor}, ${finale.accentColor})`,
                                }
                              : undefined
                          }
                        >
                          {claimed ? (
                            <IconComp className="h-5 w-5" />
                          ) : isReady ? (
                            <Gift className="h-5 w-5" />
                          ) : (
                            <Lock className="h-4 w-4" />
                          )}
                        </div>

                        <Badge
                          variant={
                            claimed ? "success" : isReady ? "gold" : "outline"
                          }
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px]",
                            !claimed &&
                              !isReady &&
                              "border-slate-200 bg-white/80 text-slate-500 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/80 dark:text-slate-300"
                          )}
                        >
                          {claimed
                            ? "Mühürlendi"
                            : isReady
                              ? "Hazine Hazır!"
                              : "Kilitli"}
                        </Badge>
                      </div>

                      <div className="relative z-10 mt-2.5">
                        <p
                          className={cn(
                            "text-[10px] font-bold uppercase tracking-wider",
                            claimed
                              ? "text-sky-700 dark:text-cyan-300"
                              : isReady
                                ? "text-amber-700 dark:text-amber-300"
                                : "text-slate-400 dark:text-slate-400"
                          )}
                        >
                          {monthCode} • {chapter?.name ?? `${finale.month}. Ay`}
                        </p>
                        <p
                          className={cn(
                            "mt-0.5 line-clamp-1 font-display text-xs font-bold",
                            claimed || isReady
                              ? "text-slate-800 dark:text-slate-100"
                              : "text-slate-600 dark:text-slate-200"
                          )}
                        >
                          {finale.collectibleTitle}
                        </p>
                        <p className="mt-1 line-clamp-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                          {claimed ? (
                            <span className="font-mono font-semibold text-indigo-800 dark:text-amber-300">
                              {claimed.serialCode}
                            </span>
                          ) : isReady ? (
                            <span className="font-semibold text-amber-800 dark:text-amber-300">
                              +{formatNumber(finale.mysteryChestBonusPoints)} EP Açılmayı Bekliyor
                            </span>
                          ) : (
                            <span>
                              İlerleme: %{monthProg?.percent ?? 0} • +{finale.mysteryChestBonusPoints} EP
                            </span>
                          )}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Separator className="bg-sky-100 dark:bg-cyan-400/15" />

              {/* Compact 4-Card Consecutive Streak Milestones Strip */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    <Flame className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                    <span>Ardışık Seri Rozetleri (+100 EP Bonus)</span>
                  </p>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Mevcut seri: <strong className="text-slate-800 dark:text-slate-100">{streakCount} ay</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {streakBadges.map((badge) => {
                    const isUnlocked = unlockedBadgeIds.has(badge.id);
                    const IconComp = resolveIcon(badge.iconName, Flame);
                    const isSelected = selectedStreakBadgeId === badge.id;

                    return (
                      <button
                        key={badge.id}
                        type="button"
                        onClick={() =>
                          setSelectedStreakBadgeId((prev) =>
                            prev === badge.id ? null : badge.id
                          )
                        }
                        className={cn(
                          "flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400",
                          isUnlocked
                            ? "border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50/70 text-slate-800 shadow-sm hover:-translate-y-0.5 dark:border-amber-400/35 dark:from-amber-500/15 dark:to-amber-950/20 dark:text-slate-100"
                            : "border-dashed border-sky-200/70 bg-[#F5FAFE] text-slate-400 hover:bg-sky-50/70 dark:border-cyan-400/20 dark:bg-[#11243C]/70 dark:text-slate-300 dark:hover:bg-[#11243C]",
                          isSelected && "ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-[#0C1B2E]"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            isUnlocked
                              ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm"
                              : "bg-sky-100/60 text-slate-400 dark:bg-cyan-500/15 dark:text-slate-400"
                          )}
                        >
                          {isUnlocked ? (
                            <IconComp className="h-4 w-4" />
                          ) : (
                            <Lock className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "truncate font-display text-xs font-bold",
                              isUnlocked
                                ? "text-slate-800 dark:text-slate-100"
                                : "text-slate-400 dark:text-slate-300"
                            )}
                          >
                            {badge.streakMilestone} Aylık Seri
                          </p>
                          <p
                            className={cn(
                              "truncate text-[10px] font-medium",
                              isUnlocked
                                ? "text-amber-700 dark:text-amber-300"
                                : "text-slate-400 dark:text-slate-400"
                            )}
                          >
                            {isUnlocked
                              ? "Kazanıldı"
                              : `${streakCount}/${badge.streakMilestone} ay`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedStreakBadge && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/60 px-3.5 py-2.5 text-xs dark:border-amber-400/30 dark:bg-amber-500/10">
                    <div>
                      <span className="font-display font-bold text-slate-800 dark:text-slate-100">
                        {selectedStreakBadge.title}
                      </span>
                      <span className="mx-1.5 text-slate-400">•</span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {selectedStreakBadge.description}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStreakBadgeId(null)}
                      className="shrink-0 font-semibold text-amber-800 hover:text-amber-950 dark:text-amber-300 dark:hover:text-amber-200"
                    >
                      Gizle
                    </button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------------------- TAB 2: ÖDÜLLER -------------------- */}
        <TabsContent value="oduller" className="space-y-4">
          {/* Spendable Balance Banner */}
          <div className="flex flex-col justify-between gap-3 rounded-3xl border border-amber-200/80 bg-gradient-to-r from-amber-50/95 via-white to-sky-50/95 p-4 shadow-sm dark:border-amber-400/30 dark:from-amber-500/15 dark:via-[#0C1B2E] dark:to-cyan-500/15 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm">
                <Coins className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Harcanabilir Ege Puan Bakiyen
                </p>
                <p className="font-display text-xl font-bold text-slate-800 dark:text-slate-100 sm:text-2xl">
                  {formatNumber(points)}{" "}
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">Ege Puan</span>
                </p>
              </div>
            </div>

            <Badge variant="gold" className="self-start rounded-full px-3.5 py-1 text-xs sm:self-center">
              <Ticket className="h-3.5 w-3.5" />
              <span>{gameState.claimedRewards.length} Aktif Kupon</span>
            </Badge>
          </div>

          {/* Redemption Feedback Alert */}
          {rewardFeedback && (
            <div
              role="status"
              className={cn(
                "flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-sm",
                rewardFeedback.success
                  ? "border-emerald-200 bg-emerald-50/90 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                  : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-950/60 dark:text-rose-200"
              )}
            >
              <div className="flex items-center gap-2.5">
                {rewardFeedback.success ? (
                  <Gift className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-300" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                )}
                <div>
                  <p className="font-semibold">{rewardFeedback.message}</p>
                  {rewardFeedback.voucherCode && (
                    <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-200">
                      Dijital kupon kodun:{" "}
                      <strong className="font-mono text-slate-900 dark:text-amber-200">
                        {rewardFeedback.voucherCode}
                      </strong>
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRewardFeedback(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white"
              >
                Kapat
              </button>
            </div>
          )}

          {/* Rewards Catalog */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-800 dark:text-slate-100 sm:text-lg">
                Kampüs Ödül Kataloğu
              </h2>
              <Badge
                variant="secondary"
                className="rounded-full bg-sky-100/80 text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
              >
                {rewards.length} ayrıcalık
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {rewards.map((reward) => {
                const IconComp = resolveIcon(reward.iconName, Gift);
                const canAfford = points >= reward.cost;
                const deficit = Math.max(0, reward.cost - points);

                return (
                  <Card
                    key={reward.id}
                    className={cn(
                      "flex flex-col justify-between rounded-3xl border-sky-100/90 bg-white/95 transition-all dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95",
                      canAfford
                        ? "hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_12px_28px_-12px_rgba(14,165,233,0.2)] dark:hover:border-cyan-400/40"
                        : "opacity-90"
                    )}
                  >
                    <CardHeader className="pb-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white shadow-sm">
                            <IconComp className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge
                                variant="secondary"
                                className="rounded-full bg-sky-100/80 text-[10px] text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
                              >
                                {reward.category}
                              </Badge>
                              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {reward.partnerLocation}
                              </span>
                            </div>
                            <CardTitle className="mt-1 text-sm text-slate-800 dark:text-slate-100 sm:text-base">
                              {reward.title}
                            </CardTitle>
                          </div>
                        </div>

                        <Badge
                          variant="gold"
                          className="shrink-0 rounded-full px-2.5 py-0.5 font-display text-xs font-bold"
                        >
                          {formatNumber(reward.cost)} EP
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
                      <div className="space-y-2">
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {reward.description}
                        </p>
                        <p className="rounded-xl bg-sky-50/70 px-3 py-1.5 text-[11px] text-slate-500 dark:bg-[#11243C]/90 dark:text-slate-300">
                          {reward.terms}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        {!canAfford ? (
                          <span className="text-xs font-medium text-rose-600 dark:text-rose-300">
                            {formatNumber(deficit)} EP eksik
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Kullanıma hazır</span>
                          </span>
                        )}

                        <Button
                          variant={canAfford ? "gold" : "outline"}
                          size="sm"
                          disabled={!canAfford}
                          onClick={() => handleRedeem(reward.id)}
                          className="shrink-0 rounded-full px-4"
                        >
                          <Gift className="h-3.5 w-3.5" />
                          <span>{canAfford ? "Ödülü Kullan" : "Yetersiz Puan"}</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Claimed Digital Vouchers */}
          <Card className="rounded-3xl border-sky-100/90 bg-white/95 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base text-slate-800 dark:text-slate-100 sm:text-lg">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                    <Ticket className="h-4 w-4" />
                  </span>
                  <span>Kazanılan Ödüllerim / Dijital Kuponlar</span>
                </CardTitle>
                <Badge variant="gold" className="rounded-full">
                  {sortedClaimedRewards.length} Kupon
                </Badge>
              </div>
            </CardHeader>

            <CardContent>
              {sortedClaimedRewards.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-[#F5FAFE] px-4 py-7 text-center dark:border-cyan-400/25 dark:bg-[#11243C]/70">
                  <Ticket className="h-8 w-8 text-sky-300 dark:text-cyan-400/60" />
                  <p className="mt-2 font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                    Henüz dijital kuponun yok
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-300">
                    Yukarıdaki kampüs ödüllerinden birini seçerek ilk dijital kuponunu oluşturabilirsin.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {sortedClaimedRewards.map((claimed) => {
                    const isCopied = copiedVoucherId === claimed.id;
                    return (
                      <div
                        key={claimed.id}
                        className="flex flex-col justify-between gap-2.5 rounded-2xl border-2 border-dashed border-sky-300 bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/50 p-3.5 shadow-sm dark:border-cyan-400/35 dark:from-[#11243C] dark:via-[#0C1B2E] dark:to-indigo-950/50"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                              {claimed.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                              <Clock className="h-3 w-3" />
                              <span>{formatTurkishDateTime(claimed.claimedAt)}</span>
                            </p>
                          </div>
                          <Badge variant="gold" className="shrink-0 rounded-full text-[11px]">
                            -{formatNumber(claimed.cost)} EP
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-white px-3 py-1.5 shadow-sm dark:border-cyan-400/25 dark:bg-[#07111F]/90">
                          <code className="font-mono text-xs font-bold tracking-wider text-indigo-800 dark:text-cyan-300 sm:text-sm">
                            {claimed.voucherCode}
                          </code>
                          <Button
                            variant={isCopied ? "turquoise" : "outline"}
                            size="sm"
                            onClick={() =>
                              handleCopyVoucher(claimed.id, claimed.voucherCode)
                            }
                            className="h-7 rounded-full px-2.5 text-xs"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Kopyalandı</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Kopyala</span>
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------------------- TAB 3: SIRALAMA (CLEAN SEGMENTED TOGGLE) -------------------- */}
        <TabsContent value="siralama" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Sıralama Görünümü"
              className="inline-flex rounded-full border border-sky-100 bg-white p-1 shadow-sm dark:border-cyan-400/20 dark:bg-[#0C1B2E]/90"
            >
              {(
                [
                  { id: "students", label: "Öğrenciler" },
                  { id: "faculties", label: "Fakülteler" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLeaderboardToggle(opt.id)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-all",
                    leaderboardToggle === opt.id
                      ? "bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] text-white shadow-sm"
                      : "text-slate-600 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-200"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {userFacultyStanding && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1 text-xs font-medium text-sky-800 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-cyan-200">
                <Building2 className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                <span>
                  <strong>{userFacultyStanding.faculty}</strong> •{" "}
                  <strong>{userFacultyStanding.rank}. sıra</strong>
                </span>
              </div>
            )}
          </div>

          {leaderboardToggle === "students" ? (
            <Card className="rounded-3xl border-sky-100/90 bg-white/95 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base text-slate-800 dark:text-slate-100 sm:text-lg">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                        <Trophy className="h-4 w-4" />
                      </span>
                      <span>Bireysel Öğrenci Sıralaması</span>
                    </CardTitle>
                    <CardDescription className="mt-1 dark:text-slate-300">
                      Bornova Kampüsü&apos;nde en yüksek toplam puana ulaşan kaşifler.
                    </CardDescription>
                  </div>
                  {currentUserRank && (
                    <Badge className="rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] text-white">
                      Sıralaman: #{currentUserRank}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {topThreeStudents.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {topThreeStudents.map((student, idx) => {
                      const rank = idx + 1;
                      const isFirst = rank === 1;
                      return (
                        <div
                          key={student.id}
                          className={cn(
                            "relative flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all",
                            isFirst
                              ? "border-amber-300/90 bg-gradient-to-b from-amber-50/95 via-white to-sky-50/40 shadow-sm dark:border-amber-400/40 dark:from-amber-500/15 dark:via-[#0C1B2E] dark:to-cyan-950/30 sm:order-2 sm:-mt-1"
                              : rank === 2
                                ? "border-sky-100 bg-gradient-to-b from-sky-50/70 to-white dark:border-cyan-400/20 dark:from-cyan-500/10 dark:to-[#0C1B2E] sm:order-1"
                                : "border-indigo-100 bg-gradient-to-b from-indigo-50/60 to-white dark:border-indigo-400/25 dark:from-indigo-500/10 dark:to-[#0C1B2E] sm:order-3",
                            student.isCurrentUser &&
                              "ring-2 ring-sky-400 ring-offset-1 dark:ring-cyan-400 dark:ring-offset-[#0C1B2E]"
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-bold",
                              isFirst
                                ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm"
                                : "border border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-200"
                            )}
                          >
                            {isFirst ? (
                              <Crown className="h-4 w-4" />
                            ) : (
                              <span>#{rank}</span>
                            )}
                          </div>

                          <div
                            className={cn(
                              "mt-2 flex h-11 w-11 items-center justify-center rounded-2xl font-display text-sm font-bold shadow-sm",
                              student.isCurrentUser
                                ? "bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white"
                                : "bg-sky-100 text-indigo-800 dark:bg-[#11243C] dark:text-cyan-200"
                            )}
                          >
                            {getInitials(student.fullName)}
                          </div>

                          <div className="mt-2 flex items-center justify-center gap-1.5">
                            <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                              {student.fullName}
                            </p>
                            {student.isCurrentUser && (
                              <Badge className="border-sky-200 bg-sky-100 px-1.5 py-0 text-[10px] text-sky-800 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-200">
                                Sen
                              </Badge>
                            )}
                          </div>

                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                            {student.faculty}
                          </p>

                          <div className="mt-2.5 flex items-center gap-1.5">
                            <Badge variant="gold" className="rounded-full font-display text-xs">
                              {formatNumber(student.points)} EP
                            </Badge>
                            <Badge variant="outline" className="rounded-full text-[11px]">
                              {student.completedMonths}/12 Ay
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <Separator className="bg-sky-100 dark:bg-cyan-400/15" />

                <div className="space-y-2">
                  {studentLeaderboard.map((student, index) => {
                    const rank = index + 1;
                    return (
                      <div
                        key={student.id}
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 transition-colors",
                          student.isCurrentUser
                            ? "border-sky-300 bg-gradient-to-r from-sky-50/95 to-indigo-50/50 ring-1 ring-sky-200/80 dark:border-cyan-400/45 dark:from-cyan-500/15 dark:to-indigo-500/15 dark:ring-cyan-400/30"
                            : "border-sky-100/80 bg-white hover:bg-sky-50/40 dark:border-cyan-400/15 dark:bg-[#11243C]/65 dark:hover:bg-[#11243C]"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold",
                              rank <= 3
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200"
                                : "bg-sky-50 text-slate-600 dark:bg-[#0C1B2E] dark:text-slate-300"
                            )}
                          >
                            #{rank}
                          </span>

                          <div
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold",
                              student.isCurrentUser
                                ? "bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white shadow-sm"
                                : "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                            )}
                          >
                            {getInitials(student.fullName)}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                                {student.fullName}
                              </span>
                              {student.isCurrentUser && (
                                <Badge className="border-sky-200 bg-sky-100 text-[10px] font-bold text-sky-800 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-200">
                                  Sen
                                </Badge>
                              )}
                            </div>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {student.faculty}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="hidden items-center gap-1.5 sm:flex">
                            <Badge variant="outline" className="rounded-full text-[11px]">
                              Sv. {student.level}
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="rounded-full bg-sky-100/80 text-[11px] text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
                            >
                              {student.completedMonths}/12 Ay
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="font-display text-sm font-bold text-indigo-800 dark:text-cyan-300">
                              {formatNumber(student.points)} EP
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 sm:hidden">
                              Sv. {student.level} • {student.completedMonths}/12 Ay
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-3xl border-sky-100/90 bg-white/95 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base text-slate-800 dark:text-slate-100 sm:text-lg">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <span>Fakülteler Arası Puan Sıralaması</span>
                    </CardTitle>
                    <CardDescription className="mt-1 dark:text-slate-300">
                      Kazandığın her Ege Puan fakültenin genel toplamına anlık eklenir.
                    </CardDescription>
                  </div>
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-sky-100/80 text-sky-800 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
                  >
                    {facultyStandings.length} Fakülte
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-2.5">
                {facultyStandings.map((item) => {
                  const pct = Math.max(
                    6,
                    Math.round((item.points / topFacultyPoints) * 100)
                  );
                  const isTop3 = item.rank <= 3;

                  return (
                    <div
                      key={item.faculty}
                      className={cn(
                        "rounded-2xl border p-3.5 transition-all",
                        item.isUserFaculty
                          ? "border-sky-300 bg-gradient-to-r from-sky-50/95 via-white to-indigo-50/50 ring-1 ring-sky-200/80 shadow-sm dark:border-cyan-400/45 dark:from-cyan-500/15 dark:via-[#0C1B2E] dark:to-indigo-500/15 dark:ring-cyan-400/30"
                          : "border-sky-100/80 bg-white hover:border-sky-200 hover:bg-sky-50/30 dark:border-cyan-400/15 dark:bg-[#11243C]/65 dark:hover:border-cyan-400/30 dark:hover:bg-[#11243C]"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold",
                              item.rank === 1
                                ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm"
                                : item.rank === 2
                                  ? "border border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-200"
                                  : item.rank === 3
                                    ? "border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
                                    : "bg-sky-50 text-slate-600 dark:bg-[#0C1B2E] dark:text-slate-300"
                            )}
                          >
                            {isTop3 ? (
                              <Medal className="h-4 w-4" />
                            ) : (
                              <span>#{item.rank}</span>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                                {item.rank}. {item.faculty}
                              </span>
                              {item.isUserFaculty && (
                                <Badge className="border-sky-200 bg-sky-100 text-[10px] font-bold text-sky-800 dark:border-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-200">
                                  Senin Fakülten
                                </Badge>
                              )}
                            </div>
                            <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Users className="h-3 w-3 text-sky-500 dark:text-cyan-300" />
                              <span>{item.studentCount} aktif kaşif</span>
                            </p>
                          </div>
                        </div>

                        <span className="font-display text-sm font-bold text-indigo-800 dark:text-cyan-300 sm:text-base">
                          {formatNumber(item.points)} EP
                        </span>
                      </div>

                      <Progress
                        value={pct}
                        max={100}
                        className="mt-2.5 h-2 bg-sky-100/80 dark:bg-[#07111F]"
                        indicatorClassName={cn(
                          item.isUserFaculty
                            ? "bg-gradient-to-r from-[#0EA5E9] via-[#38BDF8] to-[#4338CA]"
                            : isTop3
                              ? "bg-gradient-to-r from-amber-400 to-amber-500"
                              : "bg-gradient-to-r from-sky-400 to-indigo-400"
                        )}
                      />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* -------------------- TAB 4: GEÇMİŞ -------------------- */}
        <TabsContent value="gecmis" className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <Card className="rounded-2xl border-emerald-100 bg-emerald-50/60 p-3 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500/15">
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Toplam Kazanılan
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-emerald-700 dark:text-emerald-200 sm:text-lg">
                +{formatNumber(totalEarnedPoints)} EP
              </p>
            </Card>
            <Card className="rounded-2xl border-rose-100 bg-rose-50/50 p-3 shadow-sm dark:border-rose-400/30 dark:bg-rose-500/15">
              <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                Ödüllerde Harcanan
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-rose-600 dark:text-rose-200 sm:text-lg">
                -{formatNumber(totalSpentPoints)} EP
              </p>
            </Card>
            <Card className="rounded-2xl border-sky-100 bg-sky-50/70 p-3 shadow-sm dark:border-cyan-400/30 dark:bg-cyan-500/15">
              <p className="text-[11px] font-semibold text-sky-700 dark:text-cyan-300">
                Harcanabilir Bakiye
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-indigo-800 dark:text-cyan-200 sm:text-lg">
                {formatNumber(points)} EP
              </p>
            </Card>
          </div>

          <Card className="rounded-3xl border-sky-100/90 bg-white/95 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base text-slate-800 dark:text-slate-100 sm:text-lg">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                      <History className="h-4 w-4" />
                    </span>
                    <span>Puan Hareketleri</span>
                  </CardTitle>
                  <CardDescription className="mt-1 dark:text-slate-300">
                    Bilmeceler, fiziksel görevler, ay/seri bonusları ve ödül harcamaların.
                  </CardDescription>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "all", label: "Tümü" },
                      { id: "riddle", label: "Bilmece" },
                      { id: "subtask", label: "Görev" },
                      { id: "bonus", label: "Bonus" },
                      { id: "reward_redeem", label: "Ödül" },
                    ] as const
                  ).map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setHistoryFilter(filter.id)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition-all",
                        historyFilter === filter.id
                          ? "border-transparent bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] text-white shadow-sm"
                          : "border-sky-200/80 bg-white text-slate-600 hover:bg-sky-50 hover:text-sky-700 dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-slate-300 dark:hover:bg-cyan-500/15 dark:hover:text-cyan-200"
                      )}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {filteredTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-[#F5FAFE] px-4 py-10 text-center dark:border-cyan-400/25 dark:bg-[#11243C]/70">
                  <History className="h-9 w-9 text-sky-300 dark:text-cyan-400/60" />
                  <p className="mt-3 font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                    Henüz puan hareketi bulunmuyor
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-300">
                    Kampüs duraklarındaki bilmeceleri çözüp fiziksel görevleri tamamladıkça tüm Ege Puan hareketlerin burada listelenir.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTransactions.map((tx) => {
                    const visual = getTransactionVisual(tx.type);
                    const IconComp = visual.icon;
                    const isPositive = tx.points >= 0;

                    return (
                      <div
                        key={tx.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-sky-100/90 bg-white p-3.5 transition-colors hover:bg-sky-50/35 dark:border-cyan-400/15 dark:bg-[#11243C]/65 dark:hover:bg-[#11243C]"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div
                            className={cn(
                              "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl",
                              visual.iconBg,
                              visual.iconColor
                            )}
                          >
                            <IconComp className="h-4 w-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant={visual.badgeVariant} className="rounded-full text-[10px]">
                                {visual.label}
                              </Badge>
                              {tx.month && (
                                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                  {MONTH_CHAPTERS.find((c) => c.month === tx.month)?.name ??
                                    `${tx.month}. Ay`}
                                </span>
                              )}
                            </div>

                            <p className="mt-1 font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                              {tx.title}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
                              {tx.description}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-400">
                              <Clock className="h-3 w-3" />
                              <span>{formatTurkishDateTime(tx.timestamp)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-3 py-1 font-display text-xs font-bold sm:text-sm",
                              tx.type === "month_bonus" ||
                                tx.type === "streak_bonus" ||
                                tx.type === "monthly_finale"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200"
                                : isPositive
                                  ? "bg-sky-100/80 text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-200"
                                  : "bg-rose-100/80 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200"
                            )}
                          >
                            {isPositive ? `+${formatNumber(tx.points)}` : formatNumber(tx.points)}{" "}
                            EP
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ==================== UNIFIED MONTH SEAL & FINALE MODAL ==================== */}
      <Dialog
        open={Boolean(selectedFinale)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedFinaleMonth(null);
            setJustClaimedMonth(null);
          }
        }}
      >
        <DialogContent
          hideCloseButton
          className="overflow-y-auto overflow-x-hidden rounded-3xl border-sky-200/90 p-0 dark:border-cyan-400/30 dark:bg-[#0C1B2E] sm:max-w-lg"
        >
          {selectedFinale && (() => {
            const chapter = MONTH_CHAPTERS.find(
              (c) => c.month === selectedFinale.month
            );
            const monthBadge = monthlyBadgeByMonth.get(selectedFinale.month);
            const monthProg = monthProgressMap.get(selectedFinale.month);
            const claimed = getClaimedMonthlyFinale(selectedFinale.month);
            const isReady = isMonthlyFinaleReady(selectedFinale.month);
            const IconComp = resolveIcon(
              monthBadge?.iconName ?? selectedFinale.iconName,
              Award
            );
            const isFreshlyClaimed = justClaimedMonth === selectedFinale.month;
            const isCopied =
              copiedVoucherId === `modal-finale-${selectedFinale.month}`;

            return (
              <div className="relative">
                {/* Colored Header Banner */}
                <div
                  className="relative overflow-hidden rounded-t-3xl px-6 pb-5 pt-6 text-white"
                  style={{
                    background: `linear-gradient(135deg, ${selectedFinale.themeColor}, ${selectedFinale.accentColor})`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFinaleMonth(null);
                      setJustClaimedMonth(null);
                    }}
                    aria-label="Kapat"
                    className="absolute right-4 top-4 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-slate-900/25 text-white backdrop-blur-md transition-colors hover:bg-slate-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {claimed && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      <div className="ege-holo-sweep absolute -inset-y-8 w-28 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                    </div>
                  )}

                  <DialogHeader className="relative z-10 pr-10 text-left">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-white/20 text-white shadow-sm backdrop-blur-md">
                          <IconComp className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/85">
                            {chapter?.name ?? `${selectedFinale.month}. Ay`} • Aylık Mühür
                          </p>
                          <DialogTitle className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                            {selectedFinale.collectibleTitle}
                          </DialogTitle>
                        </div>
                      </div>

                      {claimed && (
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1 rounded-full border border-white/50 bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md",
                            isFreshlyClaimed && "ege-stamp-reveal"
                          )}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                          <span>{selectedFinale.sealText}</span>
                        </span>
                      )}
                    </div>
                    <DialogDescription className="mt-2 text-xs text-white/90 sm:text-sm">
                      {isFreshlyClaimed
                        ? `Tebrikler! ${chapter?.name ?? `${selectedFinale.month}. Ay`} hazinesi açıldı ve +${formatNumber(selectedFinale.mysteryChestBonusPoints)} Ege Puan hesabına eklendi.`
                        : selectedFinale.subtitle}
                    </DialogDescription>
                  </DialogHeader>
                </div>

                {/* Modal Body */}
                <div className="space-y-3.5 bg-white p-6 dark:bg-[#0C1B2E]">
                  {/* Monthly Badge Info */}
                  {monthBadge && (
                    <div className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/55 p-3.5 dark:border-cyan-400/20 dark:bg-[#11243C]/85">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#4338CA] text-white shadow-sm">
                        <Award className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-xs font-bold text-slate-800 dark:text-slate-100 sm:text-sm">
                            {monthBadge.title}
                          </span>
                          <Badge
                            variant={
                              unlockedBadgeIds.has(monthBadge.id)
                                ? "turquoise"
                                : "outline"
                            }
                            className="rounded-full text-[10px]"
                          >
                            {unlockedBadgeIds.has(monthBadge.id)
                              ? "Rozet Kazanıldı"
                              : "Kilitli Rozet"}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                          {monthBadge.description}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Chest & Bonus Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 dark:border-amber-400/30 dark:bg-amber-500/15">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        {selectedFinale.chestTitle}
                      </p>
                      <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                        {selectedFinale.title}
                      </p>
                    </div>
                    <Badge
                      variant="gold"
                      className="rounded-full border-amber-300 bg-white px-3 py-1 font-display text-xs font-bold text-amber-800 dark:border-amber-400/40 dark:bg-[#07111F] dark:text-amber-300"
                    >
                      +{formatNumber(claimed?.bonusPoints ?? selectedFinale.mysteryChestBonusPoints)}{" "}
                      Ege Puan
                    </Badge>
                  </div>

                  {/* Memory Quote */}
                  <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-3.5 dark:border-cyan-400/20 dark:bg-[#11243C]/85">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-cyan-300">
                      Kampüs Hatıra Notu
                    </p>
                    <p className="flex items-start gap-2 text-xs italic leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
                      <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#0EA5E9] dark:text-cyan-300" />
                      <span>&ldquo;{selectedFinale.memoryQuote}&rdquo;</span>
                    </p>
                  </div>

                  {/* Campus Perk */}
                  <div className="rounded-2xl border border-sky-100 bg-white p-3.5 shadow-sm dark:border-cyan-400/20 dark:bg-[#11243C]/85">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-indigo-900 dark:text-cyan-200">
                        Özel Kampüs Ayrıcalığı
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 dark:text-cyan-300">
                        <MapPin className="h-3 w-3" />
                        <span>{selectedFinale.perkLocation}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {selectedFinale.campusPerk}
                    </p>
                  </div>

                  {/* Serial Code / Claim CTA / Locked Hint */}
                  {claimed ? (
                    <div className="space-y-2 rounded-2xl border-2 border-dashed border-amber-300 bg-gradient-to-r from-amber-50/70 via-white to-sky-50/70 p-3.5 dark:border-amber-400/35 dark:from-amber-500/10 dark:via-[#11243C] dark:to-cyan-500/10">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          Hatıra Kartı Seri Kodu
                        </span>
                        <span>{formatTurkishDateTime(claimed.claimedAt)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 dark:border-amber-400/30 dark:bg-[#07111F]">
                        <code className="font-mono text-sm font-bold tracking-wider text-indigo-900 dark:text-amber-300">
                          {claimed.serialCode}
                        </code>
                        <Button
                          type="button"
                          size="sm"
                          variant={isCopied ? "turquoise" : "outline"}
                          onClick={() =>
                            handleCopyVoucher(
                              `modal-finale-${selectedFinale.month}`,
                              claimed.serialCode
                            )
                          }
                          className="h-8 rounded-full px-3 text-xs"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Kopyalandı</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Kopyala</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ) : isReady ? (
                    <Button
                      type="button"
                      variant="gold"
                      onClick={() => handleClaimFinale(selectedFinale.month)}
                      className="w-full rounded-2xl py-5 font-display text-sm font-bold shadow-md"
                    >
                      <Unlock className="h-4 w-4" />
                      <span>
                        Hazineyi Aç &amp; +{formatNumber(selectedFinale.mysteryChestBonusPoints)} EP Kazan
                      </span>
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-sky-200 bg-[#F5FAFE] px-3.5 py-3 text-xs text-slate-600 dark:border-cyan-400/25 dark:bg-[#11243C]/80 dark:text-slate-300">
                      <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>
                        Bu hatıra kartı ve gizli hazine sandığı,{" "}
                        <strong className="dark:text-slate-100">{chapter?.name ?? `${selectedFinale.month}. Ay`}</strong>{" "}
                        bölümündeki tüm duraklar tamamlandığında açılır (%{monthProg?.percent ?? 0} tamamlandı).
                      </span>
                    </div>
                  )}

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setSelectedFinaleMonth(null);
                        setJustClaimedMonth(null);
                      }}
                      className="w-full rounded-2xl sm:w-auto"
                    >
                      Kapat
                    </Button>
                  </DialogFooter>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
