import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEMO_USER_EMAIL, loadGameState } from "@/services/gameStore";
import type {
  AuthProvider,
  AuthResult,
  EmailValidationResult,
  LoginOrRegisterInput,
  UserProfile,
} from "@/types/quest";

export const EGE_EMAIL_ERROR_MESSAGE =
  "Yalnızca @ogrenci.ege.edu.tr veya @ege.edu.tr uzantılı Ege Üniversitesi e-posta adresleri kabul edilir.";

export const DEMO_STUDENT_PROFILE = {
  fullName: "Ege Demir",
  email: DEMO_USER_EMAIL,
  faculty: "Mühendislik Fakültesi",
} as const;

const SESSION_STORAGE_KEY = "ege_kesfet_session_v1";
const USERS_STORAGE_KEY = "ege_kesfet_users_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readUsersMap(): Record<string, UserProfile> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, UserProfile>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeUsersMap(users: Record<string, UserProfile>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

function writeSession(user: UserProfile | null): void {
  if (!isBrowser()) return;
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage errors
  }
}

export function validateEgeEmail(email: string): EmailValidationResult {
  const normalized = email.trim().toLowerCase();

  if (!normalized) {
    return {
      valid: false,
      error: "Lütfen Ege Üniversitesi kurumsal e-posta adresini gir.",
    };
  }

  const parts = normalized.split("@");
  if (parts.length !== 2) {
    return {
      valid: false,
      error: EGE_EMAIL_ERROR_MESSAGE,
    };
  }

  const [localPart, domain] = parts;
  const localPartRegex = /^[a-z0-9._-]+$/;

  if (!localPart || !localPartRegex.test(localPart)) {
    return {
      valid: false,
      error: "Geçerli bir e-posta kullanıcı adı girmelisin.",
    };
  }

  if (domain === "ogrenci.ege.edu.tr") {
    return {
      valid: true,
      role: "student",
      normalizedEmail: normalized,
    };
  }

  if (domain === "ege.edu.tr") {
    return {
      valid: true,
      role: "staff",
      normalizedEmail: normalized,
    };
  }

  return {
    valid: false,
    error: EGE_EMAIL_ERROR_MESSAGE,
  };
}

/**
 * LocalStorage-backed AuthProvider.
 * Designed around the `AuthProvider` interface so Supabase Auth can be swapped in
 * later with zero changes to UI components or GameContext consumers.
 */
export class LocalStorageAuthProvider implements AuthProvider {
  validateEgeEmail(email: string): EmailValidationResult {
    return validateEgeEmail(email);
  }

  loginOrRegister(input: LoginOrRegisterInput): AuthResult {
    const emailCheck = this.validateEgeEmail(input.email);
    if (!emailCheck.valid || !emailCheck.normalizedEmail || !emailCheck.role) {
      return {
        success: false,
        error: emailCheck.error ?? EGE_EMAIL_ERROR_MESSAGE,
      };
    }

    const trimmedName = input.fullName.trim();
    if (trimmedName.length < 2) {
      return {
        success: false,
        error: "Lütfen ad ve soyadını en az 2 karakter olacak şekilde gir.",
      };
    }

    const trimmedFaculty = input.faculty.trim();
    if (!trimmedFaculty) {
      return {
        success: false,
        error: "Lütfen fakülteni seç.",
      };
    }

    const users = readUsersMap();
    const existing = users[emailCheck.normalizedEmail];

    const profile: UserProfile = existing
      ? {
          ...existing,
          fullName: trimmedName,
          faculty: trimmedFaculty,
          role: emailCheck.role,
        }
      : {
          id: `ege-user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          fullName: trimmedName,
          email: emailCheck.normalizedEmail,
          faculty: trimmedFaculty,
          role: emailCheck.role,
          isDemo: emailCheck.normalizedEmail === DEMO_USER_EMAIL,
          createdAt: new Date().toISOString(),
        };

    users[profile.email] = profile;
    writeUsersMap(users);
    writeSession(profile);

    // Ensure initial state is ready
    loadGameState(profile.email, profile.isDemo);

    return {
      success: true,
      user: profile,
    };
  }

  loginDemoStudent(): AuthResult {
    const users = readUsersMap();
    const existing = users[DEMO_STUDENT_PROFILE.email];

    const demoUser: UserProfile = existing
      ? {
          ...existing,
          isDemo: true,
        }
      : {
          id: "ege-demo-student",
          fullName: DEMO_STUDENT_PROFILE.fullName,
          email: DEMO_STUDENT_PROFILE.email,
          faculty: DEMO_STUDENT_PROFILE.faculty,
          role: "student",
          isDemo: true,
          createdAt: new Date("2026-01-10T09:00:00.000Z").toISOString(),
        };

    users[demoUser.email] = demoUser;
    writeUsersMap(users);
    writeSession(demoUser);

    // Pre-seed rich demo progress if not yet present
    loadGameState(demoUser.email, true);

    return {
      success: true,
      user: demoUser,
    };
  }

  getCurrentSession(): UserProfile | null {
    if (!isBrowser()) return null;
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as UserProfile;
      if (!parsed || typeof parsed.email !== "string") return null;
      const validation = this.validateEgeEmail(parsed.email);
      if (!validation.valid) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  logout(): void {
    writeSession(null);
  }

  updateProfile(
    updates: Partial<Pick<UserProfile, "fullName" | "faculty">>
  ): AuthResult {
    const current = this.getCurrentSession();
    if (!current) {
      return {
        success: false,
        error: "Aktif oturum bulunamadı.",
      };
    }

    const nextFullName =
      updates.fullName !== undefined ? updates.fullName.trim() : current.fullName;
    const nextFaculty =
      updates.faculty !== undefined ? updates.faculty.trim() : current.faculty;

    if (nextFullName.length < 2) {
      return {
        success: false,
        error: "Ad ve soyad en az 2 karakter olmalıdır.",
      };
    }

    if (!nextFaculty) {
      return {
        success: false,
        error: "Geçerli bir fakülte seçmelisin.",
      };
    }

    const updatedUser: UserProfile = {
      ...current,
      fullName: nextFullName,
      faculty: nextFaculty,
    };

    const users = readUsersMap();
    users[updatedUser.email] = updatedUser;
    writeUsersMap(users);
    writeSession(updatedUser);

    return {
      success: true,
      user: updatedUser,
    };
  }
}

export interface MagicLinkResult {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Supabase-backed AuthProvider with safe LocalStorage fallback for demo & offline mode.
 * Provides `sendMagicLink(email)` and `syncSessionFromSupabase()` for Supabase Auth sessions.
 */
export class SupabaseAuthProvider implements AuthProvider {
  private readonly localFallback = new LocalStorageAuthProvider();

  validateEgeEmail(email: string): EmailValidationResult {
    return validateEgeEmail(email);
  }

  loginOrRegister(input: LoginOrRegisterInput): AuthResult {
    const result = this.localFallback.loginOrRegister(input);
    const supabase = getSupabaseClient();
    if (result.success && result.user && supabase) {
      void this.syncProfileToSupabase(result.user);
    }
    return result;
  }

  loginDemoStudent(): AuthResult {
    return this.localFallback.loginDemoStudent();
  }

  getCurrentSession(): UserProfile | null {
    return this.localFallback.getCurrentSession();
  }

  logout(): void {
    this.localFallback.logout();
    const supabase = getSupabaseClient();
    if (supabase) {
      void supabase.auth.signOut();
    }
  }

  updateProfile(
    updates: Partial<Pick<UserProfile, "fullName" | "faculty">>
  ): AuthResult {
    const result = this.localFallback.updateProfile(updates);
    const supabase = getSupabaseClient();
    if (result.success && result.user && supabase) {
      void this.syncProfileToSupabase(result.user);
    }
    return result;
  }

  async sendMagicLink(
    email: string,
    metadata?: { fullName?: string; faculty?: string }
  ): Promise<MagicLinkResult> {
    const check = this.validateEgeEmail(email);
    if (!check.valid || !check.normalizedEmail) {
      return {
        success: false,
        error: check.error ?? EGE_EMAIL_ERROR_MESSAGE,
      };
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return {
        success: false,
        error: "Supabase yapılandırılmamış. Yerel depolama modu kullanılıyor.",
      };
    }

    try {
      const emailRedirectTo = isBrowser() ? window.location.origin : undefined;
      const { error } = await supabase.auth.signInWithOtp({
        email: check.normalizedEmail,
        options: {
          emailRedirectTo,
          data: {
            full_name: metadata?.fullName?.trim() || undefined,
            faculty: metadata?.faculty?.trim() || undefined,
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        message: `${check.normalizedEmail} adresine giriş bağlantısı gönderildi.`,
      };
    } catch {
      return {
        success: false,
        error: "Supabase bağlantı hatası oluştu.",
      };
    }
  }

  async syncSessionFromSupabase(): Promise<UserProfile | null> {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return this.getCurrentSession();
    }

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user?.email) {
        return this.getCurrentSession();
      }

      const emailCheck = this.validateEgeEmail(data.user.email);
      if (!emailCheck.valid || !emailCheck.normalizedEmail || !emailCheck.role) {
        return null;
      }

      const { data: profileRow } = await supabase
        .from("profiles")
        .select("id, email, full_name, faculty, role, created_at")
        .eq("id", data.user.id)
        .maybeSingle();

      const profile: UserProfile = {
        id: data.user.id,
        email: emailCheck.normalizedEmail,
        fullName:
          profileRow?.full_name ||
          (data.user.user_metadata?.full_name as string | undefined) ||
          emailCheck.normalizedEmail.split("@")[0],
        faculty:
          profileRow?.faculty ||
          (data.user.user_metadata?.faculty as string | undefined) ||
          "Mühendislik Fakültesi",
        role:
          profileRow?.role === "staff" || profileRow?.role === "student"
            ? profileRow.role
            : emailCheck.role,
        isDemo: emailCheck.normalizedEmail === DEMO_USER_EMAIL,
        createdAt: profileRow?.created_at || data.user.created_at || new Date().toISOString(),
      };

      const users = readUsersMap();
      users[profile.email] = profile;
      writeUsersMap(users);
      writeSession(profile);
      return profile;
    } catch {
      return this.getCurrentSession();
    }
  }

  private async syncProfileToSupabase(profile: UserProfile): Promise<void> {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user || data.user.email?.toLowerCase() !== profile.email.toLowerCase()) {
        return;
      }
      await supabase
        .from("profiles")
        .upsert(
          {
            id: data.user.id,
            email: profile.email,
            full_name: profile.fullName,
            faculty: profile.faculty,
            role: profile.role,
          },
          { onConflict: "id" }
        );
    } catch {
      // Ignore background sync failures
    }
  }
}

const localAuthProvider = new LocalStorageAuthProvider();
const supabaseAuthProvider = new SupabaseAuthProvider();

export function getAuthProvider(): AuthProvider {
  return isSupabaseConfigured() ? supabaseAuthProvider : localAuthProvider;
}

export const authService: AuthProvider = getAuthProvider();

export function loginOrRegister(input: LoginOrRegisterInput): AuthResult {
  return getAuthProvider().loginOrRegister(input);
}

export function loginDemoStudent(): AuthResult {
  return getAuthProvider().loginDemoStudent();
}

export function getCurrentSession(): UserProfile | null {
  return getAuthProvider().getCurrentSession();
}

export function logout(): void {
  getAuthProvider().logout();
}

export function updateProfile(
  updates: Partial<Pick<UserProfile, "fullName" | "faculty">>
): AuthResult {
  return getAuthProvider().updateProfile(updates);
}
