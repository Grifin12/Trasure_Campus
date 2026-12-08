import { getSupabaseClient } from "@/lib/supabase/client";
import {
  BASE_FACULTY_SCORES,
  CAMPUS_LOCATIONS,
  CAMPUS_REWARDS,
  LEVEL_THRESHOLDS,
  MOCK_LEADERBOARD,
  MONTH_CHAPTERS,
  getLocationById,
  getLocationsByMonth,
  getMonthChapter,
  getMonthlyFinaleByMonth,
} from "@/data/quests";
import type {
  CampusLocation,
  ClaimMonthlyFinaleResult,
  ClaimedMonthlyFinale,
  ClaimedReward,
  FacultyStanding,
  GameState,
  LeaderboardEntry,
  LevelInfo,
  LocationProgress,
  MonthNumber,
  MonthProgress,
  PointTransaction,
  RedeemRewardResult,
  RiddleAttemptResult,
  SubTaskCompleteResult,
  SubTaskCompletionDetail,
  UserProfile,
} from "@/types/quest";

export const DEMO_USER_EMAIL = "ornek@ogrenci.ege.edu.tr";
export const MONTH_COMPLETION_BONUS = 150;
export const STREAK_MILESTONE_BONUS = 100;
export const STREAK_MILESTONES: readonly number[] = [3, 6, 9, 12] as const;

const GAME_STATE_PREFIX = "ege_kesfet_game_state_v1:";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function generateVoucherCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `EGE-2026-${suffix}`;
}

function generateFinaleSerialCode(month: MonthNumber): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const monthPad = String(month).padStart(2, "0");
  return `EGE-SERI-${monthPad}-${suffix}`;
}

export function normalizeTurkishText(value: string): string {
  return value
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .replace(/Ö/g, "o")
    .replace(/ö/g, "o")
    .replace(/Ü/g, "u")
    .replace(/ü/g, "u")
    .replace(/Ş/g, "s")
    .replace(/ş/g, "s")
    .replace(/Ç/g, "c")
    .replace(/ç/g, "c")
    .replace(/Ğ/g, "g")
    .replace(/ğ/g, "g")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function checkRiddleAnswer(
  location: CampusLocation,
  userInput: string
): boolean {
  const normalizedInput = normalizeTurkishText(userInput);
  if (!normalizedInput) {
    return false;
  }

  const normalizedAnswer = normalizeTurkishText(location.riddle.answer);
  if (normalizedInput === normalizedAnswer) {
    return true;
  }

  const normalizedKeywords = location.riddle.acceptedKeywords.map(
    normalizeTurkishText
  );

  for (const keyword of normalizedKeywords) {
    if (!keyword) continue;
    if (normalizedInput === keyword) {
      return true;
    }
    if (keyword.length >= 4 && normalizedInput.includes(keyword)) {
      return true;
    }
  }

  return false;
}

export function calculateConsecutiveStreak(completedMonths: MonthNumber[]): number {
  if (completedMonths.length === 0) {
    return 0;
  }
  const uniqueSorted = Array.from(new Set(completedMonths)).sort((a, b) => a - b);
  let longest = 1;
  let current = 1;

  for (let i = 1; i < uniqueSorted.length; i += 1) {
    if (uniqueSorted[i] === uniqueSorted[i - 1] + 1) {
      current += 1;
      if (current > longest) {
        longest = current;
      }
    } else {
      current = 1;
    }
  }

  return longest;
}

export function getNextStreakMilestone(streakCount: number): number {
  for (const milestone of STREAK_MILESTONES) {
    if (streakCount < milestone) {
      return milestone;
    }
  }
  return 12;
}

export function getLevelInfo(totalEarnedPoints: number): LevelInfo {
  const safePoints = Math.max(0, totalEarnedPoints);
  let currentIdx = 0;

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (safePoints >= LEVEL_THRESHOLDS[i].minPoints) {
      currentIdx = i;
    }
  }

  const current = LEVEL_THRESHOLDS[currentIdx];
  const next = LEVEL_THRESHOLDS[currentIdx + 1] ?? null;

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      currentPoints: safePoints,
      minPoints: current.minPoints,
      nextLevelPoints: null,
      progressPercent: 100,
      pointsToNextLevel: 0,
    };
  }

  const span = next.minPoints - current.minPoints;
  const gainedInLevel = safePoints - current.minPoints;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((gainedInLevel / span) * 100))
  );

  return {
    level: current.level,
    title: current.title,
    currentPoints: safePoints,
    minPoints: current.minPoints,
    nextLevelPoints: next.minPoints,
    progressPercent,
    pointsToNextLevel: Math.max(0, next.minPoints - safePoints),
  };
}

export function createEmptyGameState(
  userEmail: string,
  selectedMonth: MonthNumber = 1
): GameState {
  return {
    userEmail: userEmail.trim().toLowerCase(),
    points: 0,
    totalEarnedPoints: 0,
    unlockedLocationIds: [],
    completedSubTaskIds: [],
    subTaskDetails: {},
    completedMonths: [],
    unlockedBadgeIds: [],
    awardedStreakMilestones: [],
    transactions: [],
    claimedRewards: [],
    claimedMonthlyFinales: {},
    selectedMonth,
    updatedAt: new Date().toISOString(),
  };
}

export function createDemoGameState(
  userEmail: string = DEMO_USER_EMAIL
): GameState {
  const baseDate = new Date("2026-02-24T10:00:00.000Z").getTime();
  const ts = (offsetHours: number): string =>
    new Date(baseDate + offsetHours * 3600 * 1000).toISOString();

  const demoLocations = [
    ...getLocationsByMonth(1),
    ...getLocationsByMonth(2),
  ];

  const unlockedLocationIds: string[] = [];
  const completedSubTaskIds: string[] = [];
  const subTaskDetails: Record<string, SubTaskCompletionDetail> = {};
  const transactions: PointTransaction[] = [];
  let totalPoints = 0;
  let hourCursor = 0;

  for (const month of [1, 2] as MonthNumber[]) {
    const monthLocs = demoLocations.filter((loc) => loc.month === month);
    for (const loc of monthLocs) {
      unlockedLocationIds.push(loc.id);
      totalPoints += loc.riddle.points;
      transactions.push({
        id: `demo-tx-riddle-${loc.id}`,
        type: "riddle",
        points: loc.riddle.points,
        title: `Bilmece Çözüldü: ${loc.shortName}`,
        description: `${loc.name} lokasyonunun kilidi açıldı.`,
        timestamp: ts(hourCursor),
        month,
        locationId: loc.id,
      });
      hourCursor += 2;

      for (const task of loc.subTasks) {
        completedSubTaskIds.push(task.id);
        totalPoints += task.points;
        subTaskDetails[task.id] = {
          completedAt: ts(hourCursor),
          scannedCode: task.qrCodeHint,
          votedOption: task.meta?.voteOptions?.[0],
          coordinates: task.verificationType === "geo" ? loc.coordinates : undefined,
          note: "Demo kampüs doğrulaması tamamlandı.",
        };
        transactions.push({
          id: `demo-tx-subtask-${task.id}`,
          type: "subtask",
          points: task.points,
          title: task.title,
          description: `${loc.name} saha görevi tamamlandı.`,
          timestamp: ts(hourCursor),
          month,
          locationId: loc.id,
          subTaskId: task.id,
        });
        hourCursor += 3;
      }
    }

    const chapter = getMonthChapter(month);
    totalPoints += chapter.bonusPoints;
    transactions.push({
      id: `demo-tx-month-bonus-${month}`,
      type: "month_bonus",
      points: chapter.bonusPoints,
      title: `${chapter.name} Ayı Tamamlama Bonusu`,
      description: `${chapter.name} bölümünün tüm görevleri tamamlandı ve rozet kazanıldı!`,
      timestamp: ts(hourCursor),
      month,
    });
    hourCursor += 24;
  }

  // Pre-claim Month 1's special finale keepsake; leave Month 2 ready to open in demo mode!
  const month1Finale = getMonthlyFinaleByMonth(1);
  const month1FinaleClaimedAt = ts(40);
  totalPoints += month1Finale.mysteryChestBonusPoints;
  transactions.push({
    id: "demo-tx-finale-1",
    type: "monthly_finale",
    points: month1Finale.mysteryChestBonusPoints,
    title: `Ocak Seri Finali: ${month1Finale.chestTitle}`,
    description: `${month1Finale.collectibleTitle} mührü basıldı ve +${month1Finale.mysteryChestBonusPoints} gizemli sandık puanı eklendi.`,
    timestamp: month1FinaleClaimedAt,
    month: 1,
  });

  const claimedMonthlyFinales: Partial<Record<MonthNumber, ClaimedMonthlyFinale>> = {
    1: {
      month: 1,
      claimedAt: month1FinaleClaimedAt,
      bonusPoints: month1Finale.mysteryChestBonusPoints,
      rewardTitle: month1Finale.title,
      collectibleTitle: month1Finale.collectibleTitle,
      campusPerk: month1Finale.campusPerk,
      serialCode: "EGE-SERI-01-OCAK",
    },
  };

  // Most recent transactions first
  transactions.reverse();

  return {
    userEmail: userEmail.trim().toLowerCase(),
    points: totalPoints,
    totalEarnedPoints: totalPoints,
    unlockedLocationIds,
    completedSubTaskIds,
    subTaskDetails,
    completedMonths: [1, 2],
    unlockedBadgeIds: ["badge-month-1", "badge-month-2"],
    awardedStreakMilestones: [],
    transactions,
    claimedRewards: [],
    claimedMonthlyFinales,
    selectedMonth: 3, // Mart active: Merkez Kütüphane & Büyük Spor Salonu ready to play!
    updatedAt: new Date().toISOString(),
  };
}

function getStorageKey(userEmail: string): string {
  return `${GAME_STATE_PREFIX}${userEmail.trim().toLowerCase()}`;
}

export function loadGameState(userEmail: string, isDemo?: boolean): GameState {
  const normalizedEmail = userEmail.trim().toLowerCase();
  const shouldSeedDemo = isDemo || normalizedEmail === DEMO_USER_EMAIL;

  if (!isBrowser()) {
    return shouldSeedDemo
      ? createDemoGameState(normalizedEmail)
      : createEmptyGameState(normalizedEmail, 1);
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(normalizedEmail));
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      if (parsed && typeof parsed.points === "number" && Array.isArray(parsed.unlockedLocationIds)) {
        const merged: GameState = {
          ...createEmptyGameState(normalizedEmail),
          ...parsed,
          userEmail: normalizedEmail,
          totalEarnedPoints:
            typeof parsed.totalEarnedPoints === "number"
              ? parsed.totalEarnedPoints
              : parsed.points,
          claimedMonthlyFinales:
            parsed.claimedMonthlyFinales &&
            typeof parsed.claimedMonthlyFinales === "object" &&
            !Array.isArray(parsed.claimedMonthlyFinales)
              ? parsed.claimedMonthlyFinales
              : {},
        };
        const activeMonth = getCurrentActiveMonth(merged);
        if (merged.selectedMonth > activeMonth) {
          merged.selectedMonth = activeMonth;
        }
        return merged;
      }
    }
  } catch {
    // Fall through to fresh state
  }

  const initialState = shouldSeedDemo
    ? createDemoGameState(normalizedEmail)
    : createEmptyGameState(normalizedEmail, 1);

  saveGameState(initialState);
  return initialState;
}

export function saveGameState(state: GameState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      getStorageKey(state.userEmail),
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors in demo environments
  }
}

export function resetGameState(userEmail: string, asDemo?: boolean): GameState {
  const normalizedEmail = userEmail.trim().toLowerCase();
  const nextState = asDemo
    ? createDemoGameState(normalizedEmail)
    : createEmptyGameState(normalizedEmail, 1);
  saveGameState(nextState);
  return nextState;
}

export function getLocationProgress(
  state: GameState,
  locationId: string
): LocationProgress {
  const location = getLocationById(locationId);
  if (!location) {
    return {
      locationId,
      riddleSolved: false,
      completedSubTaskIds: [],
      totalSubTasks: 0,
      isCompleted: false,
      subTaskDetails: {},
    };
  }

  const riddleSolved = state.unlockedLocationIds.includes(location.id);
  const completedSubTaskIds = location.subTasks
    .filter((t) => state.completedSubTaskIds.includes(t.id))
    .map((t) => t.id);

  const subTaskDetails: Record<string, SubTaskCompletionDetail> = {};
  for (const id of completedSubTaskIds) {
    if (state.subTaskDetails[id]) {
      subTaskDetails[id] = state.subTaskDetails[id];
    }
  }

  const isCompleted =
    riddleSolved && completedSubTaskIds.length === location.subTasks.length;

  return {
    locationId: location.id,
    riddleSolved,
    completedSubTaskIds,
    totalSubTasks: location.subTasks.length,
    isCompleted,
    subTaskDetails,
  };
}

export function getMonthProgress(
  state: GameState,
  month: MonthNumber
): MonthProgress {
  const chapter = getMonthChapter(month);
  const locations = getLocationsByMonth(month);

  let unlockedLocations = 0;
  let completedLocations = 0;
  let totalSubTasks = 0;
  let completedSubTasks = 0;
  let earnedPoints = 0;
  let maxPoints = chapter.bonusPoints;

  for (const loc of locations) {
    const riddleSolved = state.unlockedLocationIds.includes(loc.id);
    maxPoints += loc.riddle.points;
    if (riddleSolved) {
      unlockedLocations += 1;
      earnedPoints += loc.riddle.points;
    }

    totalSubTasks += loc.subTasks.length;
    let locCompletedTasks = 0;

    for (const task of loc.subTasks) {
      maxPoints += task.points;
      if (state.completedSubTaskIds.includes(task.id)) {
        completedSubTasks += 1;
        locCompletedTasks += 1;
        earnedPoints += task.points;
      }
    }

    if (riddleSolved && locCompletedTasks === loc.subTasks.length) {
      completedLocations += 1;
    }
  }

  const isCompleted =
    state.completedMonths.includes(month) ||
    (locations.length > 0 && completedLocations === locations.length);

  if (isCompleted) {
    earnedPoints += chapter.bonusPoints;
  }

  // Weight progress across riddles + subtasks
  const totalSteps = locations.length + totalSubTasks;
  const completedSteps = unlockedLocations + completedSubTasks;
  const percent =
    totalSteps === 0 ? 0 : Math.round((completedSteps / totalSteps) * 100);

  return {
    month,
    totalLocations: locations.length,
    unlockedLocations,
    completedLocations,
    totalSubTasks,
    completedSubTasks,
    percent,
    isCompleted,
    earnedPoints,
    maxPoints,
  };
}

export function applySolveRiddle(
  state: GameState,
  locationId: string,
  userInput: string
): { nextState: GameState; result: RiddleAttemptResult } {
  const location = getLocationById(locationId);
  if (!location) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        message: "Lokasyon bulunamadı.",
      },
    };
  }

  const currentActiveMonth = getCurrentActiveMonth(state);
  if (location.month > currentActiveMonth) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        message: "Bu ayın görevleri henüz açılmadı.",
      },
    };
  }

  if (state.unlockedLocationIds.includes(location.id)) {
    return {
      nextState: state,
      result: {
        success: true,
        alreadySolved: true,
        pointsAwarded: 0,
        message: `${location.name} bilmecesi zaten çözüldü.`,
      },
    };
  }

  const isCorrect = checkRiddleAnswer(location, userInput);
  if (!isCorrect) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        message:
          "Cevabın eşleşmedi. İpucuna göz atabilir veya hızlı seçeneklerden birini deneyebilirsin.",
      },
    };
  }

  const now = new Date().toISOString();
  const pointsAwarded = location.riddle.points;
  const transaction: PointTransaction = {
    id: createId("tx-riddle"),
    type: "riddle",
    points: pointsAwarded,
    title: `Bilmece Çözüldü: ${location.shortName}`,
    description: `${location.name} lokasyonunun kilidi açıldı ve 360° önizleme aktif oldu.`,
    timestamp: now,
    month: location.month,
    locationId: location.id,
  };

  const nextState: GameState = {
    ...state,
    points: state.points + pointsAwarded,
    totalEarnedPoints: state.totalEarnedPoints + pointsAwarded,
    unlockedLocationIds: [...state.unlockedLocationIds, location.id],
    transactions: [transaction, ...state.transactions],
    updatedAt: now,
  };

  return {
    nextState,
    result: {
      success: true,
      pointsAwarded,
      message: `Tebrikler! ${location.name} kilidi açıldı (+${pointsAwarded} Ege Puan).`,
    },
  };
}

export function applyCompleteSubTask(
  state: GameState,
  locationId: string,
  subTaskId: string,
  details?: Partial<Omit<SubTaskCompletionDetail, "completedAt">>
): { nextState: GameState; result: SubTaskCompleteResult } {
  const location = getLocationById(locationId);
  if (!location) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        newBadgeIds: [],
        message: "Lokasyon bulunamadı.",
      },
    };
  }

  const currentActiveMonth = getCurrentActiveMonth(state);
  if (location.month > currentActiveMonth) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        newBadgeIds: [],
        message: "Bu ayın görevleri henüz açılmadı.",
      },
    };
  }

  if (!state.unlockedLocationIds.includes(location.id)) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        newBadgeIds: [],
        message:
          "Önce 1. Aşama bilmecesini çözerek bu lokasyonun kilidini açmalısın.",
      },
    };
  }

  const subTask = location.subTasks.find((t) => t.id === subTaskId);
  if (!subTask) {
    return {
      nextState: state,
      result: {
        success: false,
        pointsAwarded: 0,
        newBadgeIds: [],
        message: "Alt görev bulunamadı.",
      },
    };
  }

  if (state.completedSubTaskIds.includes(subTask.id)) {
    return {
      nextState: state,
      result: {
        success: true,
        alreadyCompleted: true,
        pointsAwarded: 0,
        newBadgeIds: [],
        message: "Bu görev zaten tamamlandı.",
      },
    };
  }

  const now = new Date().toISOString();
  const newTransactions: PointTransaction[] = [];
  let totalAddedPoints = subTask.points;

  const taskTx: PointTransaction = {
    id: createId("tx-subtask"),
    type: "subtask",
    points: subTask.points,
    title: subTask.title,
    description: `${location.name} saha görevi doğrulandı.`,
    timestamp: now,
    month: location.month,
    locationId: location.id,
    subTaskId: subTask.id,
  };
  newTransactions.push(taskTx);

  const nextCompletedSubTaskIds = [...state.completedSubTaskIds, subTask.id];
  const nextSubTaskDetails: Record<string, SubTaskCompletionDetail> = {
    ...state.subTaskDetails,
    [subTask.id]: {
      completedAt: now,
      ...details,
    },
  };

  let nextCompletedMonths = [...state.completedMonths];
  const nextUnlockedBadgeIds = [...state.unlockedBadgeIds];
  const nextAwardedStreakMilestones = [...state.awardedStreakMilestones];
  const newBadgeIds: string[] = [];

  let monthCompleted: MonthNumber | undefined;
  let monthBonusAwarded: number | undefined;
  let streakBonusAwarded: number | undefined;
  let streakMilestone: number | undefined;

  // Check if entire month is now complete
  const monthLocations = getLocationsByMonth(location.month);
  const isMonthNowComplete =
    monthLocations.length > 0 &&
    monthLocations.every(
      (loc) =>
        state.unlockedLocationIds.includes(loc.id) &&
        loc.subTasks.every((t) => nextCompletedSubTaskIds.includes(t.id))
    );

  if (isMonthNowComplete && !nextCompletedMonths.includes(location.month)) {
    const chapter = getMonthChapter(location.month);
    nextCompletedMonths = [...nextCompletedMonths, location.month].sort(
      (a, b) => a - b
    ) as MonthNumber[];
    monthCompleted = location.month;
    monthBonusAwarded = chapter.bonusPoints;
    totalAddedPoints += chapter.bonusPoints;

    if (!nextUnlockedBadgeIds.includes(chapter.badgeId)) {
      nextUnlockedBadgeIds.push(chapter.badgeId);
      newBadgeIds.push(chapter.badgeId);
    }

    newTransactions.unshift({
      id: createId("tx-month"),
      type: "month_bonus",
      points: chapter.bonusPoints,
      title: `${chapter.name} Ayı Tamamlama Bonusu`,
      description: `${chapter.name} bölümündeki tüm görevleri bitirdin ve ay rozetini kazandın!`,
      timestamp: now,
      month: location.month,
    });

    // Check consecutive streak milestones (3, 6, 9, 12)
    const streakCount = calculateConsecutiveStreak(nextCompletedMonths);
    for (const milestone of STREAK_MILESTONES) {
      if (
        streakCount >= milestone &&
        !nextAwardedStreakMilestones.includes(milestone)
      ) {
        nextAwardedStreakMilestones.push(milestone);
        streakMilestone = milestone;
        streakBonusAwarded = (streakBonusAwarded ?? 0) + STREAK_MILESTONE_BONUS;
        totalAddedPoints += STREAK_MILESTONE_BONUS;

        const streakBadgeId = `streak-${milestone}`;
        if (!nextUnlockedBadgeIds.includes(streakBadgeId)) {
          nextUnlockedBadgeIds.push(streakBadgeId);
          newBadgeIds.push(streakBadgeId);
        }

        newTransactions.unshift({
          id: createId("tx-streak"),
          type: "streak_bonus",
          points: STREAK_MILESTONE_BONUS,
          title: `${milestone} Aylık Ege Serisi Bonusu`,
          description: `Art arda ${milestone} ay boyunca kampüs görevlerini eksiksiz tamamladın!`,
          timestamp: now,
          month: location.month,
        });
      }
    }
  }

  const nextState: GameState = {
    ...state,
    points: state.points + totalAddedPoints,
    totalEarnedPoints: state.totalEarnedPoints + totalAddedPoints,
    completedSubTaskIds: nextCompletedSubTaskIds,
    subTaskDetails: nextSubTaskDetails,
    completedMonths: nextCompletedMonths,
    unlockedBadgeIds: nextUnlockedBadgeIds,
    awardedStreakMilestones: nextAwardedStreakMilestones,
    transactions: [...newTransactions, ...state.transactions],
    updatedAt: now,
  };

  let message = `"${subTask.title}" tamamlandı (+${subTask.points} Ege Puan).`;
  if (monthCompleted && monthBonusAwarded) {
    const chapter = getMonthChapter(monthCompleted);
    message += ` ${chapter.name} ayı tamamlandı (+${monthBonusAwarded} Bonus Puan)!`;
  }
  if (streakMilestone && streakBonusAwarded) {
    message += ` ${streakMilestone} Aylık Ege Serisi bonusu (+${streakBonusAwarded} Puan)!`;
  }

  return {
    nextState,
    result: {
      success: true,
      pointsAwarded: totalAddedPoints,
      monthCompleted,
      monthBonusAwarded,
      streakBonusAwarded,
      streakMilestone,
      newBadgeIds,
      message,
    },
  };
}

export function applyRedeemReward(
  state: GameState,
  rewardId: string
): { nextState: GameState; result: RedeemRewardResult } {
  const reward = CAMPUS_REWARDS.find((r) => r.id === rewardId);
  if (!reward) {
    return {
      nextState: state,
      result: {
        success: false,
        message: "Ödül bulunamadı.",
      },
    };
  }

  if (state.points < reward.cost) {
    const missing = reward.cost - state.points;
    return {
      nextState: state,
      result: {
        success: false,
        message: `Yetersiz Ege Puan. Bu ödül için ${missing} puan daha kazanmalısın.`,
      },
    };
  }

  const now = new Date().toISOString();
  const claimedReward: ClaimedReward = {
    id: createId("claim"),
    rewardId: reward.id,
    title: reward.title,
    cost: reward.cost,
    voucherCode: generateVoucherCode(),
    claimedAt: now,
  };

  const redeemTx: PointTransaction = {
    id: createId("tx-redeem"),
    type: "reward_redeem",
    points: -reward.cost,
    title: `Ödül Alındı: ${reward.title}`,
    description: `Kupon kodu: ${claimedReward.voucherCode} (${reward.partnerLocation})`,
    timestamp: now,
    rewardId: reward.id,
  };

  const nextState: GameState = {
    ...state,
    points: state.points - reward.cost,
    claimedRewards: [claimedReward, ...state.claimedRewards],
    transactions: [redeemTx, ...state.transactions],
    updatedAt: now,
  };

  return {
    nextState,
    result: {
      success: true,
      claimedReward,
      message: `${reward.title} başarıyla alındı! Kupon kodun: ${claimedReward.voucherCode}`,
    },
  };
}

export function getUnclaimedCompletedMonths(state: GameState): MonthNumber[] {
  const claimedMap = state.claimedMonthlyFinales ?? {};
  return MONTH_CHAPTERS.filter((chapter) => {
    const progress = getMonthProgress(state, chapter.month);
    return progress.isCompleted && !claimedMap[chapter.month];
  }).map((chapter) => chapter.month);
}

export function applyClaimMonthlyFinale(
  state: GameState,
  month: MonthNumber
): { nextState: GameState; result: ClaimMonthlyFinaleResult } {
  const chapter = getMonthChapter(month);
  const finale = getMonthlyFinaleByMonth(month);
  const progress = getMonthProgress(state, month);

  if (!progress.isCompleted) {
    return {
      nextState: state,
      result: {
        success: false,
        bonusPointsAwarded: 0,
        message: `${chapter.name} ayı hatıra hazinesini açmak için önce ayın tüm görevlerini tamamlamalısın.`,
      },
    };
  }

  const existing = state.claimedMonthlyFinales?.[month];
  if (existing) {
    return {
      nextState: state,
      result: {
        success: true,
        alreadyClaimed: true,
        claimedFinale: existing,
        bonusPointsAwarded: 0,
        message: `${chapter.name} seri finali hatıra kartı zaten açıldı.`,
      },
    };
  }

  const now = new Date().toISOString();
  const bonusPoints = finale.mysteryChestBonusPoints;
  const claimedFinale: ClaimedMonthlyFinale = {
    month,
    claimedAt: now,
    bonusPoints,
    rewardTitle: finale.title,
    collectibleTitle: finale.collectibleTitle,
    campusPerk: finale.campusPerk,
    serialCode: generateFinaleSerialCode(month),
  };

  const finaleTx: PointTransaction = {
    id: createId("tx-finale"),
    type: "monthly_finale",
    points: bonusPoints,
    title: `${chapter.name} Seri Finali: ${finale.chestTitle}`,
    description: `${finale.collectibleTitle} mührü basıldı ve +${bonusPoints} gizemli sandık puanı eklendi.`,
    timestamp: now,
    month,
  };

  const nextCompletedMonths = state.completedMonths.includes(month)
    ? state.completedMonths
    : ([...state.completedMonths, month].sort((a, b) => a - b) as MonthNumber[]);

  const nextState: GameState = {
    ...state,
    points: state.points + bonusPoints,
    totalEarnedPoints: state.totalEarnedPoints + bonusPoints,
    completedMonths: nextCompletedMonths,
    claimedMonthlyFinales: {
      ...(state.claimedMonthlyFinales ?? {}),
      [month]: claimedFinale,
    },
    transactions: [finaleTx, ...state.transactions],
    updatedAt: now,
  };

  return {
    nextState,
    result: {
      success: true,
      claimedFinale,
      bonusPointsAwarded: bonusPoints,
      message: `${finale.title} açıldı! +${bonusPoints} Ege Puan ve "${finale.collectibleTitle}" mührü pasaportuna eklendi.`,
    },
  };
}

export function getFacultyStandings(
  user: UserProfile | null,
  userTotalEarnedPoints: number
): FacultyStanding[] {
  const mapped = BASE_FACULTY_SCORES.map((base) => {
    const isUserFaculty = Boolean(user && user.faculty === base.faculty);
    return {
      faculty: base.faculty,
      points: base.points + (isUserFaculty ? userTotalEarnedPoints : 0),
      studentCount: base.studentCount + (isUserFaculty ? 1 : 0),
      isUserFaculty,
    };
  });

  // In case a user enters a faculty outside BASE_FACULTY_SCORES
  if (user && !mapped.some((item) => item.faculty === user.faculty)) {
    mapped.push({
      faculty: user.faculty,
      points: userTotalEarnedPoints,
      studentCount: 1,
      isUserFaculty: true,
    });
  }

  return mapped
    .sort((a, b) => b.points - a.points)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));
}

export function getStudentLeaderboard(
  user: UserProfile | null,
  state: GameState | null
): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = MOCK_LEADERBOARD.map((entry) => ({
    ...entry,
    isCurrentUser: false,
  }));

  if (user && state) {
    const userLevel = getLevelInfo(state.totalEarnedPoints).level;
    entries.push({
      id: user.id,
      fullName: user.fullName,
      faculty: user.faculty,
      points: state.totalEarnedPoints,
      level: userLevel,
      completedMonths: state.completedMonths.length,
      isCurrentUser: true,
    });
  }

  return entries.sort((a, b) => b.points - a.points);
}

export function getAllMonthChaptersProgress(state: GameState): MonthProgress[] {
  return MONTH_CHAPTERS.map((chapter) => getMonthProgress(state, chapter.month));
}

export function getCurrentActiveMonth(state: GameState): MonthNumber {
  for (const chapter of MONTH_CHAPTERS) {
    if (!getMonthProgress(state, chapter.month).isCompleted) {
      return chapter.month;
    }
  }
  return 12;
}

export function isMonthUnlockedInState(
  state: GameState,
  month: MonthNumber
): boolean {
  return month <= getCurrentActiveMonth(state);
}

export function getTotalCampusSummary(state: GameState): {
  totalLocations: number;
  unlockedLocations: number;
  completedLocations: number;
  totalSubTasks: number;
  completedSubTasks: number;
} {
  let unlockedLocations = 0;
  let completedLocations = 0;
  let totalSubTasks = 0;
  let completedSubTasks = 0;

  for (const loc of CAMPUS_LOCATIONS) {
    const unlocked = state.unlockedLocationIds.includes(loc.id);
    if (unlocked) unlockedLocations += 1;
    totalSubTasks += loc.subTasks.length;

    let locDone = 0;
    for (const t of loc.subTasks) {
      if (state.completedSubTaskIds.includes(t.id)) {
        completedSubTasks += 1;
        locDone += 1;
      }
    }
    if (unlocked && locDone === loc.subTasks.length) {
      completedLocations += 1;
    }
  }

  return {
    totalLocations: CAMPUS_LOCATIONS.length,
    unlockedLocations,
    completedLocations,
    totalSubTasks,
    completedSubTasks,
  };
}

export async function loadGameStateFromSupabase(
  userId: string,
  fallbackEmail: string,
  isDemo?: boolean
): Promise<GameState> {
  const localState = loadGameState(fallbackEmail, isDemo);
  const supabase = getSupabaseClient();
  if (!supabase || !userId) {
    return localState;
  }

  try {
    const [{ data: gsRow, error: gsError }, { data: txRows }] = await Promise.all([
      supabase
        .from("game_states")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("point_transactions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);

    if (gsError || !gsRow) {
      return localState;
    }

    const mappedTransactions: PointTransaction[] = Array.isArray(txRows)
      ? txRows.map((row) => ({
          id: String(row.id),
          type: row.type as PointTransaction["type"],
          points: Number(row.points ?? 0),
          title: String(row.title ?? ""),
          description: String(row.description ?? ""),
          timestamp: String(row.created_at ?? new Date().toISOString()),
          month: typeof row.month === "number" ? (row.month as MonthNumber) : undefined,
          locationId: row.location_id ? String(row.location_id) : undefined,
          subTaskId: row.sub_task_id ? String(row.sub_task_id) : undefined,
          rewardId: row.reward_id ? String(row.reward_id) : undefined,
        }))
      : localState.transactions;

    const merged: GameState = {
      ...createEmptyGameState(fallbackEmail),
      userEmail: fallbackEmail.trim().toLowerCase(),
      points: Number(gsRow.points ?? 0),
      totalEarnedPoints: Number(gsRow.total_earned_points ?? gsRow.points ?? 0),
      unlockedLocationIds: Array.isArray(gsRow.unlocked_location_ids)
        ? gsRow.unlocked_location_ids
        : [],
      completedSubTaskIds: Array.isArray(gsRow.completed_sub_task_ids)
        ? gsRow.completed_sub_task_ids
        : [],
      subTaskDetails:
        gsRow.sub_task_details && typeof gsRow.sub_task_details === "object"
          ? gsRow.sub_task_details
          : {},
      completedMonths: Array.isArray(gsRow.completed_months)
        ? (gsRow.completed_months as MonthNumber[])
        : [],
      unlockedBadgeIds: Array.isArray(gsRow.unlocked_badge_ids)
        ? gsRow.unlocked_badge_ids
        : [],
      awardedStreakMilestones: Array.isArray(gsRow.awarded_streak_milestones)
        ? gsRow.awarded_streak_milestones
        : [],
      claimedMonthlyFinales:
        gsRow.claimed_monthly_finales && typeof gsRow.claimed_monthly_finales === "object"
          ? gsRow.claimed_monthly_finales
          : {},
      claimedRewards: Array.isArray(gsRow.claimed_rewards) ? gsRow.claimed_rewards : [],
      transactions: mappedTransactions,
      selectedMonth:
        typeof gsRow.selected_month === "number" &&
        gsRow.selected_month >= 1 &&
        gsRow.selected_month <= 12
          ? (gsRow.selected_month as MonthNumber)
          : 1,
      updatedAt: String(gsRow.updated_at ?? new Date().toISOString()),
    };

    saveGameState(merged);
    return merged;
  } catch {
    return localState;
  }
}

export async function saveGameStateToSupabase(
  userId: string,
  state: GameState
): Promise<{ success: boolean; error?: string }> {
  saveGameState(state);
  const supabase = getSupabaseClient();
  if (!supabase || !userId) {
    return { success: false, error: "Supabase yapılandırılmamış." };
  }

  try {
    const { error: gsError } = await supabase.from("game_states").upsert(
      {
        user_id: userId,
        points: state.points,
        total_earned_points: state.totalEarnedPoints,
        unlocked_location_ids: state.unlockedLocationIds,
        completed_sub_task_ids: state.completedSubTaskIds,
        sub_task_details: state.subTaskDetails,
        completed_months: state.completedMonths,
        unlocked_badge_ids: state.unlockedBadgeIds,
        awarded_streak_milestones: state.awardedStreakMilestones,
        claimed_monthly_finales: state.claimedMonthlyFinales,
        claimed_rewards: state.claimedRewards,
        selected_month: state.selectedMonth,
        updated_at: state.updatedAt,
      },
      { onConflict: "user_id" }
    );

    if (gsError) {
      return { success: false, error: gsError.message };
    }

    if (state.transactions.length > 0) {
      const recentTx = state.transactions.slice(0, 25).map((tx) => ({
        id: tx.id,
        user_id: userId,
        type: tx.type,
        points: tx.points,
        title: tx.title,
        description: tx.description,
        month: tx.month ?? null,
        location_id: tx.locationId ?? null,
        sub_task_id: tx.subTaskId ?? null,
        reward_id: tx.rewardId ?? null,
        created_at: tx.timestamp,
      }));
      await supabase
        .from("point_transactions")
        .upsert(recentTx, { onConflict: "id" });
    }

    return { success: true };
  } catch {
    return { success: false, error: "Supabase kayıt sırasında hata oluştu." };
  }
}

export async function fetchSupabaseLeaderboard(
  currentUserId?: string
): Promise<LeaderboardEntry[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return [...MOCK_LEADERBOARD];
  }

  try {
    const { data, error } = await supabase
      .from("leaderboard_view")
      .select("id, full_name, faculty, points, level, completed_months")
      .limit(50);

    if (error || !data || data.length === 0) {
      return [...MOCK_LEADERBOARD];
    }

    return data.map((row) => ({
      id: String(row.id),
      fullName: String(row.full_name ?? "Egeli Kaşif"),
      faculty: String(row.faculty ?? "Mühendislik Fakültesi"),
      points: Number(row.points ?? 0),
      level: Number(row.level ?? 1),
      completedMonths: Number(row.completed_months ?? 0),
      isCurrentUser: Boolean(currentUserId && String(row.id) === currentUserId),
    }));
  } catch {
    return [...MOCK_LEADERBOARD];
  }
}

export async function fetchSupabaseFacultyStandings(
  userFaculty?: string
): Promise<FacultyStanding[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return getFacultyStandings(null, 0);
  }

  try {
    const { data, error } = await supabase
      .from("faculty_standings_view")
      .select("faculty, points, student_count, rank");

    if (error || !data || data.length === 0) {
      return getFacultyStandings(null, 0);
    }

    return data.map((row, idx) => ({
      faculty: String(row.faculty),
      points: Number(row.points ?? 0),
      studentCount: Number(row.student_count ?? 0),
      rank: Number(row.rank ?? idx + 1),
      isUserFaculty: Boolean(userFaculty && String(row.faculty) === userFaculty),
    }));
  } catch {
    return getFacultyStandings(null, 0);
  }
}
