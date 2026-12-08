"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ALL_BADGES,
  CAMPUS_LOCATIONS,
  CAMPUS_REWARDS,
  MONTH_CHAPTERS,
  MONTH_SPECIAL_FINALES,
  getBadgeById,
  getLocationsByMonth,
  getMonthChapter,
  getMonthlyFinaleByMonth,
} from "@/data/quests";
import {
  getSupabaseStatus,
  isSupabaseConfigured,
  type SupabaseStatus,
} from "@/lib/supabase/client";
import {
  getCurrentSession,
  loginDemoStudent,
  loginOrRegister,
  logout as authLogout,
  updateProfile as authUpdateProfile,
} from "@/services/auth";
import { resetChatStorage } from "@/services/chat";
import {
  applyClaimMonthlyFinale,
  applyCompleteSubTask,
  applyRedeemReward,
  applySolveRiddle,
  calculateConsecutiveStreak,
  createEmptyGameState,
  getAllMonthChaptersProgress,
  getCurrentActiveMonth,
  getFacultyStandings,
  getLevelInfo,
  getLocationProgress,
  getMonthProgress,
  getNextStreakMilestone,
  getStudentLeaderboard,
  getTotalCampusSummary,
  getUnclaimedCompletedMonths,
  loadGameState,
  resetGameState,
  saveGameState,
  saveGameStateToSupabase,
} from "@/services/gameStore";
import {
  DEFAULT_APP_SETTINGS,
  applyReducedMotionAttribute,
  applyThemeAttribute,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
} from "@/services/settings";
import type {
  AuthResult,
  BadgeDefinition,
  CampusLocation,
  CampusReward,
  ClaimMonthlyFinaleResult,
  ClaimedMonthlyFinale,
  FacultyStanding,
  GameState,
  LeaderboardEntry,
  LevelInfo,
  LocationProgress,
  LoginOrRegisterInput,
  MonthChapter,
  MonthNumber,
  MonthProgress,
  MonthSpecialFinale,
  RedeemRewardResult,
  RiddleAttemptResult,
  SubTaskCompleteResult,
  SubTaskCompletionDetail,
  UserProfile,
} from "@/types/quest";

export interface CampusSummary {
  totalLocations: number;
  unlockedLocations: number;
  completedLocations: number;
  totalSubTasks: number;
  completedSubTasks: number;
}

export interface GameContextValue {
  // Hydration & Auth
  isHydrated: boolean;
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (input: LoginOrRegisterInput) => AuthResult;
  loginDemo: () => AuthResult;
  logout: () => void;
  updateUserProfile: (
    updates: Partial<Pick<UserProfile, "fullName" | "faculty">>
  ) => AuthResult;
  resetProgress: (asDemo?: boolean) => void;

  // Core Game State
  gameState: GameState;
  points: number;
  totalEarnedPoints: number;
  currentActiveMonth: MonthNumber;
  isMonthUnlocked: (month: MonthNumber) => boolean;
  selectedMonth: MonthNumber;
  setSelectedMonth: (month: MonthNumber) => void;
  activeChapter: MonthChapter;
  activeMonthLocations: CampusLocation[];

  // Actions
  solveRiddle: (locationId: string, userInput: string) => RiddleAttemptResult;
  completeSubTask: (
    locationId: string,
    subTaskId: string,
    details?: Partial<Omit<SubTaskCompletionDetail, "completedAt">>
  ) => SubTaskCompleteResult;
  redeemReward: (rewardId: string) => RedeemRewardResult;
  claimMonthlyFinale: (month: MonthNumber) => ClaimMonthlyFinaleResult;

  // Derived Selectors
  levelInfo: LevelInfo;
  streakCount: number;
  nextStreakMilestone: number;
  unlockedBadges: BadgeDefinition[];
  facultyStandings: FacultyStanding[];
  studentLeaderboard: LeaderboardEntry[];
  monthProgress: (month: MonthNumber) => MonthProgress;
  locationProgress: (locationId: string) => LocationProgress;
  allMonthsProgress: MonthProgress[];
  campusSummary: CampusSummary;
  getMonthlyFinale: (month: MonthNumber) => MonthSpecialFinale;
  getClaimedMonthlyFinale: (month: MonthNumber) => ClaimedMonthlyFinale | undefined;
  isMonthlyFinaleReady: (month: MonthNumber) => boolean;
  unclaimedCompletedMonths: MonthNumber[];
  claimedFinalesCount: number;

  // Settings & Storage Status
  appSettings: AppSettings;
  updateAppSettings: (updates: Partial<AppSettings>) => AppSettings;
  storageMode: "supabase" | "local";
  supabaseStatus: SupabaseStatus;
  clearChatHistory: () => void;

  // Static Data References
  chapters: MonthChapter[];
  locations: CampusLocation[];
  rewards: CampusReward[];
  badges: BadgeDefinition[];
  monthlyFinales: MonthSpecialFinale[];
}

const GUEST_INITIAL_STATE: GameState = createEmptyGameState("guest@ogrenci.ege.edu.tr", 1);

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [gameState, setGameState] = useState<GameState>(GUEST_INITIAL_STATE);
  const [appSettings, setAppSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);

  const userRef = useRef<UserProfile | null>(null);
  const gameStateRef = useRef<GameState>(GUEST_INITIAL_STATE);
  const appSettingsRef = useRef<AppSettings>(DEFAULT_APP_SETTINGS);

  const supabaseStatus = useMemo(() => getSupabaseStatus(), []);
  const storageMode: "supabase" | "local" = supabaseStatus.configured
    ? "supabase"
    : "local";

  const commitGameState = useCallback((next: GameState, persist: boolean) => {
    gameStateRef.current = next;
    setGameState(next);
    if (persist) {
      saveGameState(next);
      if (isSupabaseConfigured() && userRef.current && !userRef.current.isDemo) {
        void saveGameStateToSupabase(userRef.current.id, next);
      }
    }
  }, []);

  useEffect(() => {
    const loadedSettings = loadAppSettings();
    appSettingsRef.current = loadedSettings;
    setAppSettings(loadedSettings);
    applyThemeAttribute(loadedSettings.theme);
    applyReducedMotionAttribute(loadedSettings.reducedMotion);

    const existingSession = getCurrentSession();
    if (existingSession) {
      userRef.current = existingSession;
      setUser(existingSession);
      const loaded = loadGameState(existingSession.email, existingSession.isDemo);
      gameStateRef.current = loaded;
      setGameState(loaded);
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    applyThemeAttribute(appSettings.theme);
  }, [appSettings.theme]);

  useEffect(() => {
    applyReducedMotionAttribute(appSettings.reducedMotion);
  }, [appSettings.reducedMotion]);

  const updateAppSettings = useCallback(
    (updates: Partial<AppSettings>): AppSettings => {
      const next: AppSettings = {
        ...appSettingsRef.current,
        ...updates,
      };
      appSettingsRef.current = next;
      setAppSettings(next);
      saveAppSettings(next);
      return next;
    },
    []
  );

  const clearChatHistory = useCallback(() => {
    const faculty = userRef.current?.faculty ?? "Mühendislik Fakültesi";
    resetChatStorage(faculty);
  }, []);

  const login = useCallback(
    (input: LoginOrRegisterInput): AuthResult => {
      const result = loginOrRegister(input);
      if (result.success && result.user) {
        userRef.current = result.user;
        setUser(result.user);
        const loaded = loadGameState(result.user.email, result.user.isDemo);
        commitGameState(loaded, true);
      }
      return result;
    },
    [commitGameState]
  );

  const loginDemo = useCallback((): AuthResult => {
    const result = loginDemoStudent();
    if (result.success && result.user) {
      userRef.current = result.user;
      setUser(result.user);
      const loaded = loadGameState(result.user.email, true);
      commitGameState(loaded, true);
    }
    return result;
  }, [commitGameState]);

  const logout = useCallback(() => {
    authLogout();
    userRef.current = null;
    setUser(null);
    commitGameState(GUEST_INITIAL_STATE, false);
  }, [commitGameState]);

  const updateUserProfile = useCallback(
    (updates: Partial<Pick<UserProfile, "fullName" | "faculty">>): AuthResult => {
      const result = authUpdateProfile(updates);
      if (result.success && result.user) {
        userRef.current = result.user;
        setUser(result.user);
      }
      return result;
    },
    []
  );

  const resetProgress = useCallback(
    (asDemo?: boolean) => {
      const activeUser = userRef.current;
      if (!activeUser) return;
      const shouldSeedDemo = asDemo !== undefined ? asDemo : Boolean(activeUser.isDemo);
      const fresh = resetGameState(activeUser.email, shouldSeedDemo);
      commitGameState(fresh, true);
    },
    [commitGameState]
  );

  const setSelectedMonth = useCallback(
    (month: MonthNumber) => {
      const current = gameStateRef.current;
      const activeMonth = getCurrentActiveMonth(current);
      if (month > activeMonth) {
        if (current.selectedMonth > activeMonth) {
          const clamped: GameState = {
            ...current,
            selectedMonth: activeMonth,
            updatedAt: new Date().toISOString(),
          };
          commitGameState(clamped, Boolean(userRef.current));
        }
        return;
      }
      if (current.selectedMonth === month) return;
      const next: GameState = {
        ...current,
        selectedMonth: month,
        updatedAt: new Date().toISOString(),
      };
      commitGameState(next, Boolean(userRef.current));
    },
    [commitGameState]
  );

  const solveRiddle = useCallback(
    (locationId: string, userInput: string): RiddleAttemptResult => {
      const { nextState, result } = applySolveRiddle(
        gameStateRef.current,
        locationId,
        userInput
      );
      if (result.success && !result.alreadySolved) {
        commitGameState(nextState, Boolean(userRef.current));
      }
      return result;
    },
    [commitGameState]
  );

  const completeSubTask = useCallback(
    (
      locationId: string,
      subTaskId: string,
      details?: Partial<Omit<SubTaskCompletionDetail, "completedAt">>
    ): SubTaskCompleteResult => {
      const { nextState, result } = applyCompleteSubTask(
        gameStateRef.current,
        locationId,
        subTaskId,
        details
      );
      if (result.success && !result.alreadyCompleted) {
        commitGameState(nextState, Boolean(userRef.current));
      }
      return result;
    },
    [commitGameState]
  );

  const redeemReward = useCallback(
    (rewardId: string): RedeemRewardResult => {
      const { nextState, result } = applyRedeemReward(
        gameStateRef.current,
        rewardId
      );
      if (result.success) {
        commitGameState(nextState, Boolean(userRef.current));
      }
      return result;
    },
    [commitGameState]
  );

  const claimMonthlyFinale = useCallback(
    (month: MonthNumber): ClaimMonthlyFinaleResult => {
      const { nextState, result } = applyClaimMonthlyFinale(
        gameStateRef.current,
        month
      );
      if (result.success && !result.alreadyClaimed) {
        commitGameState(nextState, Boolean(userRef.current));
      }
      return result;
    },
    [commitGameState]
  );

  const currentActiveMonth = useMemo(
    () => getCurrentActiveMonth(gameState),
    [gameState]
  );

  const isMonthUnlocked = useCallback(
    (month: MonthNumber): boolean => month <= currentActiveMonth,
    [currentActiveMonth]
  );

  const effectiveSelectedMonth: MonthNumber =
    gameState.selectedMonth > currentActiveMonth
      ? currentActiveMonth
      : gameState.selectedMonth;

  const activeChapter = useMemo(
    () => getMonthChapter(effectiveSelectedMonth),
    [effectiveSelectedMonth]
  );

  const activeMonthLocations = useMemo(
    () => getLocationsByMonth(effectiveSelectedMonth),
    [effectiveSelectedMonth]
  );

  const levelInfo = useMemo(
    () => getLevelInfo(gameState.totalEarnedPoints),
    [gameState.totalEarnedPoints]
  );

  const streakCount = useMemo(
    () => calculateConsecutiveStreak(gameState.completedMonths),
    [gameState.completedMonths]
  );

  const nextStreakMilestone = useMemo(
    () => getNextStreakMilestone(streakCount),
    [streakCount]
  );

  const unlockedBadges = useMemo(() => {
    const resolved: BadgeDefinition[] = [];
    for (const id of gameState.unlockedBadgeIds) {
      const badge = getBadgeById(id);
      if (badge) {
        resolved.push(badge);
      }
    }
    return resolved;
  }, [gameState.unlockedBadgeIds]);

  const facultyStandings = useMemo(
    () => getFacultyStandings(user, gameState.totalEarnedPoints),
    [user, gameState.totalEarnedPoints]
  );

  const studentLeaderboard = useMemo(
    () => getStudentLeaderboard(user, user ? gameState : null),
    [user, gameState]
  );

  const allMonthsProgress = useMemo(
    () => getAllMonthChaptersProgress(gameState),
    [gameState]
  );

  const campusSummary = useMemo(
    () => getTotalCampusSummary(gameState),
    [gameState]
  );

  const monthProgress = useCallback(
    (month: MonthNumber): MonthProgress => getMonthProgress(gameState, month),
    [gameState]
  );

  const locationProgress = useCallback(
    (locationId: string): LocationProgress =>
      getLocationProgress(gameState, locationId),
    [gameState]
  );

  const getMonthlyFinale = useCallback(
    (month: MonthNumber): MonthSpecialFinale => getMonthlyFinaleByMonth(month),
    []
  );

  const getClaimedMonthlyFinale = useCallback(
    (month: MonthNumber): ClaimedMonthlyFinale | undefined =>
      gameState.claimedMonthlyFinales?.[month],
    [gameState.claimedMonthlyFinales]
  );

  const isMonthlyFinaleReady = useCallback(
    (month: MonthNumber): boolean => {
      const progress = getMonthProgress(gameState, month);
      return progress.isCompleted && !gameState.claimedMonthlyFinales?.[month];
    },
    [gameState]
  );

  const unclaimedCompletedMonths = useMemo(
    () => getUnclaimedCompletedMonths(gameState),
    [gameState]
  );

  const claimedFinalesCount = useMemo(
    () => Object.keys(gameState.claimedMonthlyFinales ?? {}).length,
    [gameState.claimedMonthlyFinales]
  );

  const value = useMemo<GameContextValue>(
    () => ({
      isHydrated,
      user,
      isAuthenticated: Boolean(user),
      login,
      loginDemo,
      logout,
      updateUserProfile,
      resetProgress,

      gameState,
      points: gameState.points,
      totalEarnedPoints: gameState.totalEarnedPoints,
      currentActiveMonth,
      isMonthUnlocked,
      selectedMonth: effectiveSelectedMonth,
      setSelectedMonth,
      activeChapter,
      activeMonthLocations,

      solveRiddle,
      completeSubTask,
      redeemReward,
      claimMonthlyFinale,

      levelInfo,
      streakCount,
      nextStreakMilestone,
      unlockedBadges,
      facultyStandings,
      studentLeaderboard,
      monthProgress,
      locationProgress,
      allMonthsProgress,
      campusSummary,
      getMonthlyFinale,
      getClaimedMonthlyFinale,
      isMonthlyFinaleReady,
      unclaimedCompletedMonths,
      claimedFinalesCount,

      appSettings,
      updateAppSettings,
      storageMode,
      supabaseStatus,
      clearChatHistory,

      chapters: MONTH_CHAPTERS,
      locations: CAMPUS_LOCATIONS,
      rewards: CAMPUS_REWARDS,
      badges: ALL_BADGES,
      monthlyFinales: MONTH_SPECIAL_FINALES,
    }),
    [
      isHydrated,
      user,
      login,
      loginDemo,
      logout,
      updateUserProfile,
      resetProgress,
      gameState,
      currentActiveMonth,
      isMonthUnlocked,
      effectiveSelectedMonth,
      setSelectedMonth,
      activeChapter,
      activeMonthLocations,
      solveRiddle,
      completeSubTask,
      redeemReward,
      claimMonthlyFinale,
      levelInfo,
      streakCount,
      nextStreakMilestone,
      unlockedBadges,
      facultyStandings,
      studentLeaderboard,
      monthProgress,
      locationProgress,
      allMonthsProgress,
      campusSummary,
      getMonthlyFinale,
      getClaimedMonthlyFinale,
      isMonthlyFinaleReady,
      unclaimedCompletedMonths,
      claimedFinalesCount,
      appSettings,
      updateAppSettings,
      storageMode,
      supabaseStatus,
      clearChatHistory,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGame() yalnızca <GameProvider> içinde kullanılabilir.");
  }
  return ctx;
}
