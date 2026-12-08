"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  GraduationCap,
  HardDrive,
  Lightbulb,
  LogOut,
  MessageSquareOff,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGame } from "@/context/GameContext";
import { EGE_FACULTIES } from "@/data/quests";
import { cn } from "@/lib/utils";

export interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ToggleRowProps {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  icon: React.ComponentType<{ className?: string }>;
}

function SettingsToggleRow({
  id,
  title,
  description,
  checked,
  onCheckedChange,
  icon: Icon,
}: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-white p-3.5 dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
      <div className="flex min-w-0 items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-400/25">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <label
            htmlFor={id}
            className="block cursor-pointer text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {title}
          </label>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-300">
            {description}
          </p>
        </div>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#07111F]",
          checked
            ? "bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] dark:from-cyan-500 dark:to-sky-500"
            : "bg-slate-200 dark:bg-[#11243C]"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>
    </div>
  );
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const {
    user,
    updateUserProfile,
    logout,
    resetProgress,
    appSettings,
    updateAppSettings,
    storageMode,
    supabaseStatus,
    clearChatHistory,
  } = useGame();

  const [fullName, setFullName] = React.useState(user?.fullName ?? "");
  const [faculty, setFaculty] = React.useState(
    user?.faculty ?? EGE_FACULTIES[0]
  );
  const [profileStatus, setProfileStatus] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [chatCleared, setChatCleared] = React.useState(false);
  const [confirmingReset, setConfirmingReset] = React.useState(false);
  const [resetNotice, setResetNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setFullName(user?.fullName ?? "");
      setFaculty(user?.faculty ?? EGE_FACULTIES[0]);
      setProfileStatus(null);
      setChatCleared(false);
      setConfirmingReset(false);
      setResetNotice(null);
    }
  }, [open, user]);

  const handleSaveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = fullName.trim();
    if (trimmed.length < 2) {
      setProfileStatus({
        type: "error",
        text: "Lütfen ad ve soyadını en az 2 karakter olacak şekilde gir.",
      });
      return;
    }

    const result = updateUserProfile({ fullName: trimmed, faculty });
    if (!result.success) {
      setProfileStatus({
        type: "error",
        text: result.error ?? "Profil güncellenemedi.",
      });
      return;
    }

    setProfileStatus({
      type: "success",
      text: "Profil bilgilerin kaydedildi.",
    });
  };

  const handleClearChat = () => {
    clearChatHistory();
    setChatCleared(true);
  };

  const handleReset = (asDemo: boolean) => {
    resetProgress(asDemo);
    setConfirmingReset(false);
    setResetNotice(
      asDemo
        ? "İlerleme Demo Başlangıç durumuna sıfırlandı."
        : "İlerleme sıfırdan başlatıldı."
    );
  };

  const handleLogout = () => {
    onOpenChange(false);
    logout();
  };

  const isDarkTheme = appSettings.theme === "dark";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideCloseButton
        className="max-w-lg overflow-y-auto overflow-x-hidden rounded-3xl border-sky-200/90 bg-gradient-to-b from-[#F8FCFF] via-white to-[#F6FBFF] p-0 shadow-[0_28px_70px_-15px_rgba(14,165,233,0.32)] dark:border-cyan-400/20 dark:from-[#07111F] dark:via-[#0A182A] dark:to-[#07111F] dark:shadow-[0_28px_70px_-15px_rgba(34,211,238,0.22)]"
      >
        {/* ======================== EGE ESİNTİSİ BAŞLIK ======================== */}
        <div className="relative rounded-t-3xl bg-gradient-to-r from-[#0EA5E9] via-[#2563EB] to-[#373E98] px-5 py-5 text-white dark:from-[#0A2540] dark:via-[#0F2F54] dark:to-[#1B2559] sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-sm dark:border-cyan-400/30 dark:bg-cyan-500/15">
                <Settings className="h-5 w-5 text-white dark:text-cyan-200" />
              </div>
              <div>
                <DialogTitle className="font-display text-lg font-bold text-white sm:text-xl">
                  Ayarlar ve Tercihler
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-sky-100 dark:text-cyan-200/85">
                  Tema atmosferi, hesap bilgilerin ve veri yönetimi
                </DialogDescription>
              </div>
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
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* ======================== 0. TEMA ATMOSFERİ ======================== */}
          <section aria-labelledby="settings-theme-heading" className="space-y-2.5">
            <h3
              id="settings-theme-heading"
              className="flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100"
            >
              <Palette className="h-4 w-4 text-[#0EA5E9] dark:text-cyan-300" />
              Tema Atmosferi
            </h3>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateAppSettings({ theme: "light" })}
                aria-pressed={!isDarkTheme}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]",
                  !isDarkTheme
                    ? "border-sky-400 bg-gradient-to-br from-[#F0FAFF] via-white to-[#FFFBEB] shadow-sm ring-1 ring-sky-300/60"
                    : "border-cyan-400/20 bg-[#0C1B2E]/90 hover:border-cyan-400/40 hover:bg-[#11243C]"
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-sky-400 text-white shadow-sm">
                  <Sun className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={cn(
                        "font-display text-sm font-bold",
                        !isDarkTheme ? "text-slate-900" : "text-slate-100"
                      )}
                    >
                      Gündüz Sahil
                    </span>
                    {!isDarkTheme && (
                      <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                        Aktif
                      </Badge>
                    )}
                  </div>
                  <p
                    className={cn(
                      "mt-0.5 text-[11px] leading-snug",
                      !isDarkTheme ? "text-slate-600" : "text-slate-300"
                    )}
                  >
                    Ferah gökyüzü, beyaz kum ve güneşli Ege esintisi.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => updateAppSettings({ theme: "dark" })}
                aria-pressed={isDarkTheme}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400",
                  isDarkTheme
                    ? "border-cyan-400/50 bg-gradient-to-br from-[#0B1E34] via-[#0F2744] to-[#16224B] shadow-[0_8px_24px_-10px_rgba(34,211,238,0.35)] ring-1 ring-cyan-400/35"
                    : "border-sky-100 bg-white hover:border-sky-300 hover:bg-sky-50/50"
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2744] via-[#1B3A6B] to-[#373E98] text-amber-300 ring-1 ring-cyan-400/35 shadow-sm">
                  <Moon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={cn(
                        "font-display text-sm font-bold",
                        isDarkTheme ? "text-sky-50" : "text-slate-900"
                      )}
                    >
                      Gece Sahil
                    </span>
                    {isDarkTheme && (
                      <Badge
                        variant="turquoise"
                        className="border-cyan-400/35 bg-cyan-500/20 px-1.5 py-0 text-[10px] text-cyan-200"
                      >
                        Aktif
                      </Badge>
                    )}
                  </div>
                  <p
                    className={cn(
                      "mt-0.5 text-[11px] leading-snug",
                      isDarkTheme ? "text-slate-300" : "text-slate-500"
                    )}
                  >
                    Ay ışıklı gece denizi, yakamoz ve fener sarısı.
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* ======================== 1. HESAP & PROFİL ======================== */}
          <section aria-labelledby="settings-account-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="settings-account-heading"
                className="flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100"
              >
                <User className="h-4 w-4 text-[#0EA5E9] dark:text-cyan-300" />
                Hesap &amp; Profil
              </h3>

              {user && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="default"
                    className="text-[11px] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200"
                  >
                    <GraduationCap className="h-3 w-3" />
                    {user.role === "staff" ? "Personel" : "Öğrenci"}
                  </Badge>
                  {user.isDemo && (
                    <Badge
                      variant="gold"
                      className="text-[11px] dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
                    >
                      Demo Hesap
                    </Badge>
                  )}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="space-y-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95"
            >
              {user?.email && (
                <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs text-slate-600 dark:border-cyan-400/15 dark:bg-[#11243C]/90 dark:text-slate-300">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    E-posta:{" "}
                  </span>
                  <span className="font-mono font-medium text-slate-800 dark:text-sky-100">
                    {user.email}
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-fullname"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Ad Soyad
                </label>
                <Input
                  id="settings-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (profileStatus) setProfileStatus(null);
                  }}
                  placeholder="Adın ve soyadın"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Fakülte / Birim
                </span>
                <Select
                  value={faculty}
                  onValueChange={(val) => {
                    setFaculty(val);
                    if (profileStatus) setProfileStatus(null);
                  }}
                >
                  <SelectTrigger aria-label="Fakülte seçimi">
                    <SelectValue placeholder="Fakülte seç" />
                  </SelectTrigger>
                  <SelectContent>
                    {EGE_FACULTIES.map((fac) => (
                      <SelectItem key={fac} value={fac}>
                        {fac}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {profileStatus && (
                <p
                  role={profileStatus.type === "error" ? "alert" : "status"}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold",
                    profileStatus.type === "error"
                      ? "border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                  )}
                >
                  {profileStatus.type === "success" && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{profileStatus.text}</span>
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="rounded-xl border-rose-200 text-rose-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Oturumu Kapat</span>
                </Button>

                <Button type="submit" size="sm" className="rounded-xl">
                  <Save className="h-3.5 w-3.5" />
                  <span>Kaydet</span>
                </Button>
              </div>
            </form>
          </section>

          {/* ======================== 2. UYGULAMA TERCİHLERİ ======================== */}
          <section aria-labelledby="settings-prefs-heading" className="space-y-2.5">
            <h3
              id="settings-prefs-heading"
              className="flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100"
            >
              <Sparkles className="h-4 w-4 text-[#0EA5E9] dark:text-cyan-300" />
              Uygulama Tercihleri
            </h3>

            <div className="space-y-2">
              <SettingsToggleRow
                id="toggle-reduced-motion"
                title="Animasyonları Azalt"
                description="Konfeti, parıltı ve mühür hareketlerini sadeleştirir."
                checked={appSettings.reducedMotion}
                onCheckedChange={(next) =>
                  updateAppSettings({ reducedMotion: next })
                }
                icon={Sparkles}
              />

              <SettingsToggleRow
                id="toggle-celebration-effects"
                title="Kutlama & Konfeti Efektleri"
                description="Ay tamamlandığında ve hazine açılışında kutlama efektlerini gösterir."
                checked={appSettings.celebrationEffects}
                onCheckedChange={(next) =>
                  updateAppSettings({ celebrationEffects: next })
                }
                icon={Sparkles}
              />

              <SettingsToggleRow
                id="toggle-verification-hints"
                title="Görev & Doğrulama İpuçları"
                description="Bilmece ipuçları ve QR/GPS doğrulama rehberlerini görünür kılar."
                checked={appSettings.showVerificationHints}
                onCheckedChange={(next) =>
                  updateAppSettings({ showVerificationHints: next })
                }
                icon={Lightbulb}
              />
            </div>
          </section>

          {/* ======================== 3. VERİ & SUPABASE DURUMU ======================== */}
          <section aria-labelledby="settings-data-heading" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="settings-data-heading"
                className="flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100"
              >
                <Database className="h-4 w-4 text-[#0EA5E9] dark:text-cyan-300" />
                Veri &amp; Supabase Durumu
              </h3>

              {storageMode === "supabase" ? (
                <Badge
                  variant="success"
                  className="text-[11px] font-bold dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  <Cloud className="h-3 w-3" />
                  Supabase Bağlı
                </Badge>
              ) : (
                <Badge
                  variant="secondary"
                  className="text-[11px] font-bold dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
                >
                  <HardDrive className="h-3 w-3" />
                  Yerel Depolama (localStorage)
                </Badge>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {storageMode === "supabase"
                  ? `Bulut senkronizasyonu aktif${supabaseStatus.urlHost ? ` (${supabaseStatus.urlHost})` : ""}.`
                  : "İlerleme ve sohbet verilerin şu an tarayıcının yerel depolama alanında (localStorage) saklanıyor. Bulut senkronizasyonu için .env.local dosyasına Supabase anahtarlarını ekleyebilirsin."}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearChat}
                  className="rounded-xl dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-cyan-200 dark:hover:bg-[#152D4A]"
                >
                  <MessageSquareOff className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                  <span>Sohbet Geçmişini Temizle</span>
                </Button>

                {!confirmingReset && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setConfirmingReset(true);
                      setResetNotice(null);
                    }}
                    className="rounded-xl border-amber-200 text-amber-800 hover:border-amber-300 hover:bg-amber-50 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
                    <span>İlerlemeyi Sıfırla</span>
                  </Button>
                )}
              </div>

              {chatCleared && (
                <p
                  role="status"
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Kampüs sohbet geçmişi temizlendi.</span>
                </p>
              )}

              {resetNotice && (
                <p
                  role="status"
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{resetNotice}</span>
                </p>
              )}

              {confirmingReset && (
                <div className="space-y-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-400/30 dark:bg-amber-500/10">
                  <div className="flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                    <p>
                      Tüm puan, rozet ve hatıra mühürlerin seçeceğin başlangıç
                      durumuna sıfırlanacak. Nasıl devam etmek istersin?
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="gold"
                      onClick={() => handleReset(true)}
                      className="rounded-xl text-slate-950"
                    >
                      Demo Başlangıç
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => handleReset(false)}
                      className="rounded-xl"
                    >
                      Sıfırdan Başla
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmingReset(false)}
                      className="rounded-xl dark:text-slate-200 dark:hover:bg-[#11243C]"
                    >
                      Vazgeç
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
