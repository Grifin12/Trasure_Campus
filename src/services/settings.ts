export type AppTheme = "light" | "dark";

export interface AppSettings {
  theme: AppTheme;
  reducedMotion: boolean;
  showVerificationHints: boolean;
  celebrationEffects: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: "light",
  reducedMotion: false,
  showVerificationHints: true,
  celebrationEffects: true,
};

export const SETTINGS_STORAGE_KEY = "ege_kesfet_app_settings_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function applyThemeAttribute(theme: AppTheme): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.theme = theme;
}

export function applyReducedMotionAttribute(reducedMotion: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.reducedMotion = String(reducedMotion);
}

export function loadAppSettings(): AppSettings {
  if (!isBrowser()) {
    return { ...DEFAULT_APP_SETTINGS };
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_APP_SETTINGS };
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === "dark" ? "dark" : "light",
      reducedMotion:
        typeof parsed.reducedMotion === "boolean"
          ? parsed.reducedMotion
          : DEFAULT_APP_SETTINGS.reducedMotion,
      showVerificationHints:
        typeof parsed.showVerificationHints === "boolean"
          ? parsed.showVerificationHints
          : DEFAULT_APP_SETTINGS.showVerificationHints,
      celebrationEffects:
        typeof parsed.celebrationEffects === "boolean"
          ? parsed.celebrationEffects
          : DEFAULT_APP_SETTINGS.celebrationEffects,
    };
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export function saveAppSettings(settings: AppSettings): void {
  applyThemeAttribute(settings.theme);
  applyReducedMotionAttribute(settings.reducedMotion);
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetAppSettings(): AppSettings {
  const defaults = { ...DEFAULT_APP_SETTINGS };
  saveAppSettings(defaults);
  return defaults;
}
