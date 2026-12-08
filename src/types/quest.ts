export type CampusCategory =
  | "Fakülteler"
  | "Kütüphane"
  | "Havuz"
  | "Spor Salonu"
  | "Yemekhane"
  | "Satış Noktaları"
  | "Kültür & Müze"
  | "Doğa & Yaşam";

export type VerificationType = "qr" | "geo" | "action" | "vote";

export type UserRole = "student" | "staff";

export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type SeasonName = "Kış" | "İlkbahar" | "Yaz" | "Sonbahar";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Riddle {
  question: string;
  hint: string;
  answer: string;
  acceptedKeywords: string[];
  choices: string[];
  points: number;
}

export interface SubTaskMeta {
  voteOptions?: string[];
  barcodePrompt?: string;
  actionButtonLabel?: string;
  rulesSummary?: string[];
  geoRadiusMeters?: number;
}

export interface SubTask {
  id: string;
  title: string;
  description: string;
  verificationType: VerificationType;
  points: number;
  qrCodeHint?: string;
  meta?: SubTaskMeta;
}

export interface CampusLocation {
  id: string;
  month: MonthNumber;
  name: string;
  shortName: string;
  category: CampusCategory;
  description: string;
  coordinates: Coordinates;
  ege360Url: string;
  ege360Label: string;
  previewFact: string;
  riddle: Riddle;
  subTasks: SubTask[];
}

export interface MonthChapter {
  month: MonthNumber;
  name: string;
  shortName: string;
  season: SeasonName;
  themeTitle: string;
  themeDescription: string;
  bonusPoints: number;
  badgeId: string;
  locationIds: string[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: string;
  kind: "monthly" | "streak";
  month?: MonthNumber;
  streakMilestone?: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  faculty: string;
  role: UserRole;
  isDemo?: boolean;
  createdAt: string;
}

export interface EmailValidationResult {
  valid: boolean;
  error?: string;
  role?: UserRole;
  normalizedEmail?: string;
}

export interface LoginOrRegisterInput {
  fullName: string;
  email: string;
  faculty: string;
}

export interface AuthResult {
  success: boolean;
  user?: UserProfile;
  error?: string;
}

export interface AuthProvider {
  validateEgeEmail(email: string): EmailValidationResult;
  loginOrRegister(input: LoginOrRegisterInput): AuthResult;
  loginDemoStudent(): AuthResult;
  getCurrentSession(): UserProfile | null;
  logout(): void;
  updateProfile(updates: Partial<Pick<UserProfile, "fullName" | "faculty">>): AuthResult;
}

export type PointTransactionType =
  | "riddle"
  | "subtask"
  | "month_bonus"
  | "streak_bonus"
  | "monthly_finale"
  | "reward_redeem";

export interface PointTransaction {
  id: string;
  type: PointTransactionType;
  points: number;
  title: string;
  description: string;
  timestamp: string;
  month?: MonthNumber;
  locationId?: string;
  subTaskId?: string;
  rewardId?: string;
}

export interface SubTaskCompletionDetail {
  completedAt: string;
  note?: string;
  votedOption?: string;
  scannedCode?: string;
  barcode?: string;
  coordinates?: Coordinates;
}

export interface CampusReward {
  id: string;
  title: string;
  description: string;
  category: CampusCategory | "Kampüs";
  cost: number;
  iconName: string;
  partnerLocation: string;
  terms: string;
}

export interface ClaimedReward {
  id: string;
  rewardId: string;
  title: string;
  cost: number;
  voucherCode: string;
  claimedAt: string;
}

export interface MonthSpecialFinale {
  month: MonthNumber;
  title: string;
  subtitle: string;
  collectibleTitle: string;
  chestTitle: string;
  memoryQuote: string;
  campusPerk: string;
  perkLocation: string;
  mysteryChestBonusPoints: number;
  themeColor: string;
  accentColor: string;
  iconName: string;
  sealText: string;
}

export interface ClaimedMonthlyFinale {
  month: MonthNumber;
  claimedAt: string;
  bonusPoints: number;
  rewardTitle: string;
  collectibleTitle: string;
  campusPerk: string;
  serialCode: string;
}

export interface ClaimMonthlyFinaleResult {
  success: boolean;
  alreadyClaimed?: boolean;
  claimedFinale?: ClaimedMonthlyFinale;
  bonusPointsAwarded: number;
  message: string;
}

export interface LeaderboardEntry {
  id: string;
  fullName: string;
  faculty: string;
  points: number;
  level: number;
  completedMonths: number;
  isCurrentUser?: boolean;
}

export interface BaseFacultyScore {
  faculty: string;
  points: number;
  studentCount: number;
}

export interface FacultyStanding {
  faculty: string;
  points: number;
  studentCount: number;
  rank: number;
  isUserFaculty?: boolean;
}

export interface LevelThreshold {
  level: number;
  title: string;
  minPoints: number;
}

export interface LevelInfo {
  level: number;
  title: string;
  currentPoints: number;
  minPoints: number;
  nextLevelPoints: number | null;
  progressPercent: number;
  pointsToNextLevel: number;
}

export interface MonthProgress {
  month: MonthNumber;
  totalLocations: number;
  unlockedLocations: number;
  completedLocations: number;
  totalSubTasks: number;
  completedSubTasks: number;
  percent: number;
  isCompleted: boolean;
  earnedPoints: number;
  maxPoints: number;
}

export interface LocationProgress {
  locationId: string;
  riddleSolved: boolean;
  completedSubTaskIds: string[];
  totalSubTasks: number;
  isCompleted: boolean;
  subTaskDetails: Record<string, SubTaskCompletionDetail>;
}

export interface GameState {
  userEmail: string;
  points: number;
  totalEarnedPoints: number;
  unlockedLocationIds: string[];
  completedSubTaskIds: string[];
  subTaskDetails: Record<string, SubTaskCompletionDetail>;
  completedMonths: MonthNumber[];
  unlockedBadgeIds: string[];
  awardedStreakMilestones: number[];
  transactions: PointTransaction[];
  claimedRewards: ClaimedReward[];
  claimedMonthlyFinales: Partial<Record<MonthNumber, ClaimedMonthlyFinale>>;
  selectedMonth: MonthNumber;
  updatedAt: string;
}

export interface RiddleAttemptResult {
  success: boolean;
  alreadySolved?: boolean;
  pointsAwarded: number;
  message: string;
}

export interface SubTaskCompleteResult {
  success: boolean;
  alreadyCompleted?: boolean;
  pointsAwarded: number;
  monthCompleted?: MonthNumber;
  monthBonusAwarded?: number;
  streakBonusAwarded?: number;
  streakMilestone?: number;
  newBadgeIds: string[];
  message: string;
}

export interface RedeemRewardResult {
  success: boolean;
  claimedReward?: ClaimedReward;
  message: string;
}
