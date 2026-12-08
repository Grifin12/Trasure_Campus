"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Compass,
  Gift,
  GraduationCap,
  HelpCircle,
  Mail,
  Moon,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useGame } from "@/context/GameContext";
import { EGE_FACULTIES } from "@/data/quests";
import {
  EGE_EMAIL_ERROR_MESSAGE,
  validateEgeEmail,
} from "@/services/auth";

export function LoginScreen() {
  const { login, loginDemo, appSettings, updateAppSettings } = useGame();
  const isDark = appSettings.theme === "dark";

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [faculty, setFaculty] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [emailTouched, setEmailTouched] = React.useState(false);

  const emailValidation = React.useMemo(() => {
    if (!email.trim()) return null;
    return validateEgeEmail(email);
  }, [email]);

  const showLiveDomainWarning = React.useMemo(() => {
    const trimmed = email.trim();
    if (!trimmed) return false;
    const hasAtDomain =
      trimmed.includes("@") && trimmed.split("@")[1]?.includes(".");
    return (
      (emailTouched || hasAtDomain) &&
      emailValidation !== null &&
      !emailValidation.valid
    );
  }, [email, emailTouched, emailValidation]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailTouched(true);
    setFormError(null);

    const check = validateEgeEmail(email);
    if (!check.valid) {
      setFormError(check.error ?? EGE_EMAIL_ERROR_MESSAGE);
      return;
    }

    const result = login({
      fullName,
      email,
      faculty,
    });

    if (!result.success) {
      setFormError(
        result.error ?? "Giriş yapılamadı. Lütfen bilgilerini kontrol et."
      );
    }
  };

  const handleDemoLogin = () => {
    setFormError(null);
    loginDemo();
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F6FBFF] dark:bg-[#07111F]">
      {/* Güneşli Ege Esintisi / Gece Sahil Karşılama Alanı */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#DFF4FE] via-[#F2FAFF] to-[#EEF2FF] text-slate-800 dark:from-[#06101E] dark:via-[#0B1E34] dark:to-[#131C42] dark:text-slate-100 pt-safe">
        {/* Ferah Gökyüzü / Ay Işığı & Yıldız Halesi */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-sky-300/30 blur-3xl dark:bg-cyan-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 -left-16 h-60 w-60 rounded-full bg-indigo-200/35 blur-3xl dark:bg-indigo-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-1/4 h-36 w-36 rounded-full bg-amber-200/30 blur-2xl dark:bg-amber-400/10"
        />

        {/* Sağ Üst Segmentli Gündüz / Gece Tema Seçici */}
        <div className="relative z-10 mx-auto flex w-full max-w-4xl justify-end px-4 pt-4 sm:px-6">
          <div
            role="group"
            aria-label="Tema seçimi"
            className="inline-flex items-center gap-0.5 rounded-full border border-sky-200/80 bg-white/80 p-0.5 shadow-sm backdrop-blur-sm dark:border-cyan-400/25 dark:bg-[#0C1B2E]/90"
          >
            <button
              type="button"
              onClick={() => {
                if (isDark) updateAppSettings({ theme: "light" });
              }}
              aria-pressed={!isDark}
              aria-label="Gündüz Sahil teması"
              className={
                !isDark
                  ? "inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  : "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-400 transition-all hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              }
            >
              <Sun className={!isDark ? "h-3.5 w-3.5 text-amber-500" : "h-3.5 w-3.5 text-slate-400"} />
              <span>Gündüz</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isDark) updateAppSettings({ theme: "dark" });
              }}
              aria-pressed={isDark}
              aria-label="Gece Sahil teması"
              className={
                isDark
                  ? "inline-flex items-center gap-1.5 rounded-full bg-[#152D4A] px-2.5 py-1 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/35 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  : "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-500 transition-all hover:text-[#373E98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              }
            >
              <Moon className={isDark ? "h-3.5 w-3.5 text-cyan-300" : "h-3.5 w-3.5 text-slate-500"} />
              <span>Gece</span>
            </button>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-5 pt-4 pb-16 text-center sm:pt-7 sm:pb-20">
          <EgeLogo
            variant="light"
            size="lg"
            subtitle="EGE ÜNİVERSİTESİ • BORNOVA KAMPÜSÜ"
            className="mb-5"
          />

          <div className="mb-3.5 flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant="secondary"
              className="border border-sky-200/80 bg-white/85 px-3 py-1 text-xs font-bold text-sky-700 shadow-sm backdrop-blur-sm dark:border-cyan-400/25 dark:bg-[#0C1B2E]/85 dark:text-cyan-200"
            >
              <Compass className="h-3.5 w-3.5 text-sky-500 dark:text-cyan-300" />
              12 Aylık Kampüs Keşif Oyunu
            </Badge>
            <Badge
              variant="gold"
              className="border border-amber-200/90 bg-amber-50/90 px-3 py-1 text-xs font-bold text-amber-700 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Award className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
              Ege Puan &amp; Rozetler
            </Badge>
          </div>

          <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-900 dark:text-sky-50 sm:text-4xl">
            Ege&apos;yi Keşfet —{" "}
            <span className="bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] bg-clip-text text-transparent dark:from-cyan-300 dark:to-sky-400">
              Bornova Kampüsü Hazine Avı
            </span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Bilmeceleri çöz, Bornova Kampüsü&apos;nün fakültelerinden kütüphanesine
            fiziksel görevleri tamamla; Ege Puan, rozet ve kampüs ödülleri kazan!
          </p>

          {/* 3 Adımlı Görsel Oyun Döngüsü Şeridi */}
          <div
            aria-label="Nasıl oynanır"
            className="mt-5 flex w-full max-w-xl flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center sm:gap-1.5"
          >
            <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200/80 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm dark:border-cyan-400/20 dark:bg-[#0C1B2E]/85 dark:text-slate-200">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-bold tabular-nums text-sky-700 dark:bg-cyan-500/20 dark:text-cyan-300">
                1
              </span>
              <HelpCircle className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-cyan-300" />
              <span>Bilmeceyi Çöz</span>
            </div>

            <ChevronRight
              aria-hidden="true"
              className="hidden h-4 w-4 shrink-0 text-sky-400 dark:text-cyan-400/70 sm:block"
            />

            <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200/80 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm dark:border-cyan-400/20 dark:bg-[#0C1B2E]/85 dark:text-slate-200">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold tabular-nums text-[#373E98] dark:bg-indigo-500/25 dark:text-indigo-200">
                2
              </span>
              <QrCode className="h-3.5 w-3.5 shrink-0 text-[#373E98] dark:text-indigo-300" />
              <span>Kampüste Doğrula</span>
            </div>

            <ChevronRight
              aria-hidden="true"
              className="hidden h-4 w-4 shrink-0 text-sky-400 dark:text-cyan-400/70 sm:block"
            />

            <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs font-semibold text-amber-900 shadow-sm backdrop-blur-sm dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-200">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200/80 text-[11px] font-bold tabular-nums text-amber-900 dark:bg-amber-400/25 dark:text-amber-200">
                3
              </span>
              <Gift className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
              <span>Mührü &amp; Ödülü Kap</span>
            </div>
          </div>
        </div>

        {/* İpeksi Yarı Saydam Ege Dalga Geçişi */}
        <EgeWave position="bottom" variant="hero" className="-mb-px" />
      </section>

      {/* Havada Duran Ferah Beyaz / Gece Yakamoz Cam Giriş Kartı */}
      <main className="relative z-10 mx-auto -mt-8 w-full max-w-md flex-1 px-4 pb-10 sm:-mt-12">
        <Card className="rounded-3xl border-sky-100/90 bg-white/95 backdrop-blur-md shadow-[0_18px_45px_-16px_rgba(14,165,233,0.22)] dark:border-cyan-400/20 dark:bg-[#0C1B2E]/95 dark:shadow-[0_22px_50px_-14px_rgba(34,211,238,0.22)]">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl text-slate-900 dark:text-slate-100">
                Kurumsal E-Posta Girişi
              </CardTitle>
              <Badge
                variant="secondary"
                className="shrink-0 border border-sky-200/70 bg-sky-50 text-[11px] font-semibold text-sky-700 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                Ege Mail
              </Badge>
            </div>
            <CardDescription className="text-slate-500 dark:text-slate-300">
              Sadece Ege Üniversitesi öğrenci ve personel e-posta adresleriyle
              giriş yapabilirsin.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Hızlı Demo Girişi */}
            <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/90 via-cyan-50/70 to-indigo-50/60 p-3.5 dark:border-cyan-400/25 dark:from-[#11243C]/95 dark:via-[#0F243E] dark:to-[#18224A]">
              <Button
                type="button"
                size="lg"
                onClick={handleDemoLogin}
                className="w-full justify-between rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105 dark:from-cyan-500 dark:to-indigo-600"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-200" />
                  <span>Hızlı Demo Öğrenci Girişi</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Button>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <span className="font-mono text-[11px] font-semibold text-sky-700 dark:text-cyan-300">
                  ornek@ogrenci.ege.edu.tr
                </span>{" "}
                hesabıyla{" "}
                <strong className="text-slate-800 dark:text-sky-100">
                  Ocak–Şubat tamamlanmış
                </strong>{" "}
                ve{" "}
                <strong className="text-sky-700 dark:text-cyan-300">
                  Mart ayı
                </strong>{" "}
                görevleri keşfe hazır açılır.
              </p>
            </div>

            <div className="relative flex items-center gap-3">
              <Separator className="flex-1 bg-sky-100 dark:bg-cyan-400/20" />
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-400">
                veya hesabınla gir
              </span>
              <Separator className="flex-1 bg-sky-100 dark:bg-cyan-400/20" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Ad Soyad */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-fullname"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  <User className="h-3.5 w-3.5 text-sky-500 dark:text-cyan-300" />
                  Ad Soyad
                </label>
                <Input
                  id="login-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Örn. Deniz Yılmaz"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  required
                />
              </div>

              {/* Ege E-posta */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  <Mail className="h-3.5 w-3.5 text-sky-500 dark:text-cyan-300" />
                  Ege Üniversitesi E-Postası
                </label>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="ad.soyad@ogrenci.ege.edu.tr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  onBlur={() => setEmailTouched(true)}
                  aria-invalid={showLiveDomainWarning || Boolean(formError)}
                  className={
                    showLiveDomainWarning
                      ? "border-rose-400 focus-visible:border-rose-500 focus-visible:ring-rose-200 dark:border-rose-400/70"
                      : emailValidation?.valid
                        ? "border-emerald-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-200 dark:border-emerald-400/60"
                        : undefined
                  }
                  required
                />

                {/* Geçerli Ege Domain Onayı */}
                {emailValidation?.valid && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-emerald-300" />
                    {emailValidation.role === "student"
                      ? "Geçerli Ege Öğrenci e-posta adresi doğrulandı."
                      : "Geçerli Ege Akademik / Personel e-posta adresi doğrulandı."}
                  </p>
                )}

                {/* Ege Dışı Domain (örn. gmail.com) Uyarı Kutusu */}
                {showLiveDomainWarning && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 p-3 text-xs leading-relaxed text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                    <div>
                      <p className="font-bold text-rose-900 dark:text-rose-100">
                        Kurumsal E-Posta Gerekli
                      </p>
                      <p className="mt-0.5">
                        {emailValidation?.error ?? EGE_EMAIL_ERROR_MESSAGE}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Fakülte Seçimi */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-faculty-trigger"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-sky-500 dark:text-cyan-300" />
                  Fakülte
                </label>
                <Select
                  value={faculty}
                  onValueChange={(value) => {
                    setFaculty(value);
                    if (formError) setFormError(null);
                  }}
                >
                  <SelectTrigger
                    id="login-faculty-trigger"
                    aria-label="Fakülte seçimi"
                  >
                    <SelectValue placeholder="Fakülteni seç" />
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

              {/* Genel Form Hata Kutusu */}
              {formError && !showLiveDomainWarning && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 p-3 text-xs leading-relaxed text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                  <p className="font-medium">{formError}</p>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                variant="outline"
                className="w-full rounded-2xl border-sky-200 bg-white font-bold text-[#3B429F] hover:border-sky-300 hover:bg-sky-50 dark:border-cyan-400/30 dark:bg-[#11243C] dark:text-cyan-200 dark:hover:border-cyan-400/50 dark:hover:bg-[#17304F]"
              >
                <span>Keşfe Başla</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="text-center text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Desteklenen uzantılar:{" "}
              <span className="font-semibold text-sky-700 dark:text-cyan-300">
                @ogrenci.ege.edu.tr
              </span>{" "}
              ve{" "}
              <span className="font-semibold text-sky-700 dark:text-cyan-300">
                @ege.edu.tr
              </span>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
