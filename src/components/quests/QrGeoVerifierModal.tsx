"use client";

import * as React from "react";
import {
  AlertTriangle,
  Barcode,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  CheckSquare,
  Compass,
  Loader2,
  MapPin,
  Navigation,
  QrCode,
  Sparkles,
  Star,
  Vote,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  CampusLocation,
  Coordinates,
  SubTask,
  SubTaskCompletionDetail,
} from "@/types/quest";

type Html5QrcodeInstance = import("html5-qrcode").Html5Qrcode;

export interface QrGeoVerifierModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: CampusLocation | null;
  subTask: SubTask | null;
  onComplete: (
    details?: Partial<Omit<SubTaskCompletionDetail, "completedAt">>
  ) => void;
}

const MAX_GEO_RADIUS_METERS = 250;

const RATING_LABELS: Record<number, string> = {
  1: "Geliştirilmeli",
  2: "Orta",
  3: "İyi",
  4: "Çok İyi",
  5: "Harika!",
};

function calculateHaversineMeters(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(earthRadius * c);
}

function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${meters} m`;
}

export function QrGeoVerifierModal({
  open,
  onOpenChange,
  location,
  subTask,
  onComplete,
}: QrGeoVerifierModalProps) {
  const rawId = React.useId();
  const qrContainerId = React.useMemo(
    () => `ege-qr-reader-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [rawId]
  );

  // Ortak başarı durumu
  const [verifiedMessage, setVerifiedMessage] = React.useState<string | null>(
    null
  );
  const completedRef = React.useRef(false);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // QR kamera durumu
  const scannerRef = React.useRef<Html5QrcodeInstance | null>(null);
  const [cameraState, setCameraState] = React.useState<
    "idle" | "starting" | "scanning" | "error"
  >("idle");
  const [cameraMessage, setCameraMessage] = React.useState<string | null>(null);

  // GPS / Konum durumu
  const [geoState, setGeoState] = React.useState<
    "idle" | "locating" | "ready" | "error"
  >("idle");
  const [geoDistance, setGeoDistance] = React.useState<number | null>(null);
  const [geoCoords, setGeoCoords] = React.useState<Coordinates | null>(null);
  const [geoError, setGeoError] = React.useState<string | null>(null);

  // Aksiyon (Barkod / Kurallar) durumu
  const [barcodeInput, setBarcodeInput] = React.useState("");
  const [barcodeError, setBarcodeError] = React.useState<string | null>(null);
  const [checkedRules, setCheckedRules] = React.useState<
    Record<number, boolean>
  >({});

  // Oylama durumu
  const [selectedVote, setSelectedVote] = React.useState<string>("");
  const [rating, setRating] = React.useState<number>(5);

  const stopQrScanner = React.useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (!instance) return;

    try {
      await instance.stop().catch(() => {});
    } catch {
      // Kamera zaten durdurulmuş olabilir
    }

    try {
      instance.clear();
    } catch {
      // DOM düğümü temizlenmiş olabilir
    }
  }, []);

  // Modal açılıp kapandığında veya görev değiştiğinde tüm yerel durumları sıfırla
  React.useEffect(() => {
    if (!open) {
      void stopQrScanner();
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      return;
    }

    completedRef.current = false;
    setVerifiedMessage(null);
    setCameraState("idle");
    setCameraMessage(null);
    setGeoState("idle");
    setGeoDistance(null);
    setGeoCoords(null);
    setGeoError(null);
    setBarcodeInput("");
    setBarcodeError(null);
    setCheckedRules({});
    setSelectedVote("");
    setRating(5);
  }, [open, subTask?.id, stopQrScanner]);

  // Unmount temizliği
  React.useEffect(() => {
    return () => {
      void stopQrScanner();
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, [stopQrScanner]);

  const finishVerification = React.useCallback(
    (
      details: Partial<Omit<SubTaskCompletionDetail, "completedAt">>,
      feedbackText: string
    ) => {
      if (completedRef.current) return;
      completedRef.current = true;
      void stopQrScanner();
      setVerifiedMessage(feedbackText);
      onComplete(details);

      closeTimerRef.current = setTimeout(() => {
        onOpenChange(false);
      }, 1150);
    },
    [onComplete, onOpenChange, stopQrScanner]
  );

  // ======================== 1. QR KOD TARAMA ========================
  const handleStartCamera = async () => {
    if (cameraState === "starting" || cameraState === "scanning") return;

    setCameraState("starting");
    setCameraMessage("Kamera başlatılıyor...");

    if (
      typeof window === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraState("error");
      setCameraMessage(
        "Bu tarayıcıda kamera erişimi desteklenmiyor veya güvenli bağlantı (HTTPS) gerekiyor. Aşağıdaki simülasyon butonuyla doğrulayabilirsin."
      );
      return;
    }

    try {
      await stopQrScanner();
      const { Html5Qrcode } = await import("html5-qrcode");
      const targetEl = document.getElementById(qrContainerId);
      if (!targetEl) {
        setCameraState("error");
        setCameraMessage(
          "Kamera alanı hazırlanamadı. Lütfen tekrar dene veya simülasyon butonunu kullan."
        );
        return;
      }

      const qrScanner = new Html5Qrcode(qrContainerId);
      scannerRef.current = qrScanner;

      await qrScanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 210, height: 210 } },
        (decodedText) => {
          finishVerification(
            {
              scannedCode: decodedText,
              note: `Kamera ile QR kod okutuldu (${decodedText})`,
            },
            `QR kod başarıyla okutuldu: ${decodedText}`
          );
        },
        () => {
          // Tarama devam ederken kare bazlı bulunamadı hatalarını yoksay
        }
      );

      setCameraState("scanning");
      setCameraMessage("Kampüs QR kodunu çerçevenin içine tut.");
    } catch (err) {
      await stopQrScanner();
      setCameraState("error");
      const errMsg = err instanceof Error ? err.message.toLowerCase() : "";
      if (errMsg.includes("permission") || errMsg.includes("notallowed")) {
        setCameraMessage(
          "Kamera izni reddedildi. Tarayıcı ayarlarından izin verebilir ya da aşağıdaki simülasyon butonuyla testi tamamlayabilirsin."
        );
      } else if (errMsg.includes("notfound") || errMsg.includes("device")) {
        setCameraMessage(
          "Cihazında aktif bir kamera bulunamadı. Aşağıdaki 'QR Okutmayı Simüle Et' butonunu kullanabilirsin."
        );
      } else {
        setCameraMessage(
          "Kamera açılamadı. Masaüstü veya test ortamındaysan aşağıdaki simülasyon butonuyla QR doğrulamasını tamamlayabilirsin."
        );
      }
    }
  };

  const handleStopCamera = async () => {
    await stopQrScanner();
    setCameraState("idle");
    setCameraMessage(null);
  };

  const handleSimulateQr = () => {
    if (!subTask) return;
    const simulatedCode =
      subTask.qrCodeHint ?? `EGE-QR-${subTask.id.toUpperCase()}`;
    finishVerification(
      {
        scannedCode: simulatedCode,
        note: `QR kod doğrulandı (${simulatedCode})`,
      },
      `QR kod doğrulandı: ${simulatedCode}`
    );
  };

  // ======================== 2. KONUM (GPS) ========================
  const allowedRadius = Math.max(
    subTask?.meta?.geoRadiusMeters ?? MAX_GEO_RADIUS_METERS,
    MAX_GEO_RADIUS_METERS
  );

  const handleCheckGeo = () => {
    if (!location) return;
    setGeoError(null);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoState("error");
      setGeoError(
        "Tarayıcın konum servislerini desteklemiyor. Test etmek için 'Konumu Doğrula (Simüle Et)' butonunu kullanabilirsin."
      );
      return;
    }

    setGeoState("locating");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userCoords: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        const dist = calculateHaversineMeters(userCoords, location.coordinates);
        setGeoCoords(userCoords);
        setGeoDistance(dist);
        setGeoState("ready");
      },
      (error) => {
        setGeoState("error");
        if (error.code === error.PERMISSION_DENIED) {
          setGeoError(
            "Konum izni reddedildi. Kampüs içi gerçek GPS kontrolü için izin verebilir veya simülasyon butonuyla devam edebilirsin."
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGeoError(
            "Konum bilgisi şu an alınamıyor. Aşağıdaki simülasyon butonuyla konum doğrulamasını tamamlayabilirsin."
          );
        } else {
          setGeoError(
            "Konum isteği zaman aşımına uğradı. Tekrar deneyebilir veya simülasyon butonunu kullanabilirsin."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 15000,
      }
    );
  };

  const handleConfirmRealGeo = () => {
    if (!location || geoDistance === null || geoDistance > allowedRadius) return;
    finishVerification(
      {
        coordinates: geoCoords ?? location.coordinates,
        note: `GPS doğrulandı (${formatDistance(geoDistance)} mesafede)`,
      },
      `${location.shortName} konum doğrulaması başarıyla tamamlandı!`
    );
  };

  const handleSimulateGeo = () => {
    if (!location) return;
    finishVerification(
      {
        coordinates: location.coordinates,
        note: `${location.shortName} konum doğrulaması (simülasyon)`,
      },
      `${location.shortName} konum check-in'i başarıyla doğrulandı!`
    );
  };

  // ======================== 3. FİZİKSEL AKSİYON ========================
  const rulesList = subTask?.meta?.rulesSummary ?? [];
  const hasRules = rulesList.length > 0;
  const hasBarcode = Boolean(subTask?.meta?.barcodePrompt);
  const allRulesChecked =
    !hasRules || rulesList.every((_, idx) => Boolean(checkedRules[idx]));

  const sampleBarcode = React.useMemo(() => {
    const prompt = subTask?.meta?.barcodePrompt ?? "";
    const match = prompt.match(/EGE-[A-Z0-9-]+/i);
    return match ? match[0].toUpperCase() : "EGE-LIB-978605";
  }, [subTask?.meta?.barcodePrompt]);

  const handleSimulateBarcode = () => {
    setBarcodeInput(sampleBarcode);
    setBarcodeError(null);
    finishVerification(
      {
        barcode: sampleBarcode,
        note: `Barkod doğrulandı (${sampleBarcode})`,
      },
      `Barkod başarıyla okutuldu: ${sampleBarcode}`
    );
  };

  const handleSubmitAction = () => {
    if (!subTask) return;

    if (hasBarcode) {
      const cleaned = barcodeInput.trim();
      if (cleaned.length < 4) {
        setBarcodeError(
          "Lütfen en az 4 karakterlik bir barkod gir veya simülasyon butonunu kullan."
        );
        return;
      }
      setBarcodeError(null);
      finishVerification(
        {
          barcode: cleaned.toUpperCase(),
          note: `Barkod doğrulandı (${cleaned.toUpperCase()})`,
        },
        `Barkod onayı tamamlandı: ${cleaned.toUpperCase()}`
      );
      return;
    }

    if (hasRules && !allRulesChecked) {
      return;
    }

    finishVerification(
      {
        note: hasRules
          ? "Kurallar incelendi ve onaylandı"
          : `${subTask.title} tamamlandı`,
      },
      `${subTask.title} başarıyla tamamlandı!`
    );
  };

  // ======================== 4. MENÜ / ETKİNLİK OYLAMASI ========================
  const voteOptions =
    subTask?.meta?.voteOptions && subTask.meta.voteOptions.length > 0
      ? subTask.meta.voteOptions
      : [
          "Ezogelin Çorbası & Hünkar Beğendi",
          "Mercimek Çorbası & İzmir Köfte",
          "Tarhana Çorbası & Tavuk Sote",
        ];

  const handleSubmitVote = () => {
    if (!selectedVote) return;
    finishVerification(
      {
        votedOption: selectedVote,
        note: `${selectedVote} (${rating}/5 yıldız)`,
      },
      `Oyun kaydedildi: ${selectedVote} (${rating}/5)`
    );
  };

  if (!location || !subTask) {
    return null;
  }

  const verificationHeaderMeta = {
    qr: {
      badge: "QR Kod Doğrulama",
      icon: QrCode,
    },
    geo: {
      badge: "Konum (GPS) Doğrulama",
      icon: MapPin,
    },
    action: {
      badge: "Fiziksel Görev Onayı",
      icon: CheckSquare,
    },
    vote: {
      badge: "Öğrenci Oylaması",
      icon: Vote,
    },
  }[subTask.verificationType];

  const HeaderIcon = verificationHeaderMeta.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-sky-100 bg-white dark:border-cyan-400/20 dark:bg-[#0C1B2E] sm:max-w-lg">
        <DialogHeader>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="border border-sky-200/80 bg-sky-50 text-[11px] font-semibold text-sky-700 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200"
            >
              <HeaderIcon className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
              {verificationHeaderMeta.badge}
            </Badge>
            <Badge
              variant="gold"
              className="border border-amber-200 bg-amber-50 text-[11px] font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />+{subTask.points}{" "}
              Ege Puan
            </Badge>
          </div>
          <DialogTitle className="text-slate-900 dark:text-sky-50">
            {subTask.title}
          </DialogTitle>
          <DialogDescription className="text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-sky-700 dark:text-cyan-300">
              {location.name}
            </span>{" "}
            — {subTask.description}
          </DialogDescription>
        </DialogHeader>

        {/* Başarı Geri Bildirimi */}
        {verifiedMessage ? (
          <div className="my-4 flex flex-col items-center justify-center rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white px-5 py-8 text-center animate-in fade-in-0 zoom-in-95 dark:border-emerald-400/30 dark:from-emerald-500/15 dark:via-[#0E2438] dark:to-[#0C1B2E]">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="font-display text-lg font-bold text-emerald-900 dark:text-emerald-200">
              Görev Başarıyla Doğrulandı!
            </h3>
            <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-100/90">
              {verifiedMessage}
            </p>
            <Badge
              variant="gold"
              className="mt-3 border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300"
            >
              +{subTask.points} Ege Puan Kazandın
            </Badge>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* ==================== QR MODU ==================== */}
            {subTask.verificationType === "qr" && (
              <div className="space-y-3.5">
                {/* Beklenen QR Kodu İpucu */}
                {subTask.qrCodeHint && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/75 px-3.5 py-2.5 text-xs dark:border-cyan-400/20 dark:bg-[#11243C]/90">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Hedef QR Kodu:
                    </span>
                    <code className="rounded-lg border border-sky-100 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-sky-800 shadow-sm dark:border-cyan-400/25 dark:bg-[#07111F] dark:text-cyan-300">
                      {subTask.qrCodeHint}
                    </code>
                  </div>
                )}

                {/* Ferah Kamera Görüntü Alanı */}
                <div
                  className={cn(
                    "overflow-hidden rounded-2xl border transition-colors",
                    cameraState === "starting" || cameraState === "scanning"
                      ? "border-sky-200 bg-slate-900 dark:border-cyan-400/30"
                      : "border-sky-100 bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/70 dark:border-cyan-400/20 dark:from-[#0B1C30] dark:via-[#0E223A] dark:to-[#131F44]"
                  )}
                >
                  <div
                    id={qrContainerId}
                    className={cn(
                      "w-full",
                      cameraState === "starting" || cameraState === "scanning"
                        ? "min-h-[240px]"
                        : "hidden"
                    )}
                  />

                  {cameraState !== "scanning" && cameraState !== "starting" && (
                    <div className="flex flex-col items-center justify-center px-5 py-8 text-center">
                      <div
                        className={cn(
                          "mb-3 flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm",
                          cameraState === "error"
                            ? "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300"
                            : "bg-white text-sky-600 ring-1 ring-sky-100 dark:bg-[#11243C] dark:text-cyan-300 dark:ring-cyan-400/25"
                        )}
                      >
                        {cameraState === "error" ? (
                          <CameraOff className="h-6 w-6" />
                        ) : (
                          <Camera className="h-6 w-6" />
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {cameraState === "error"
                          ? "Kamera Kullanılamadı"
                          : "Kampüs QR Kamerası Hazır"}
                      </p>
                      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {cameraMessage ??
                          "Mekandaki Ege'yi Keşfet QR kodunu okutmak için kamerayı başlat veya simülasyon ile hemen doğrula."}
                      </p>
                    </div>
                  )}
                </div>

                {/* Kamera Durum Mesajı (Başlatılırken veya Tarama Aktifken) */}
                {(cameraState === "starting" || cameraState === "scanning") &&
                  cameraMessage && (
                    <p className="flex items-center justify-center gap-1.5 text-center text-xs font-medium text-sky-700 dark:text-cyan-300">
                      {cameraState === "starting" && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600 dark:text-cyan-300" />
                      )}
                      <span>{cameraMessage}</span>
                    </p>
                  )}

                {/* QR Aksiyon Butonları */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  {cameraState === "scanning" ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleStopCamera}
                      className="flex-1 rounded-2xl"
                    >
                      <CameraOff className="h-4 w-4" />
                      Kamerayı Durdur
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleStartCamera}
                      disabled={cameraState === "starting"}
                      className="flex-1 rounded-2xl border-sky-200 text-slate-700 hover:bg-sky-50 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-cyan-200 dark:hover:bg-[#162F4D]"
                    >
                      {cameraState === "starting" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4 text-sky-600 dark:text-cyan-300" />
                      )}
                      Kamerayı Başlat
                    </Button>
                  )}

                  <Button
                    type="button"
                    onClick={handleSimulateQr}
                    className="flex-1 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
                  >
                    <QrCode className="h-4 w-4" />
                    QR Okutmayı Simüle Et
                  </Button>
                </div>
              </div>
            )}

            {/* ==================== GEO / KONUM MODU ==================== */}
            {subTask.verificationType === "geo" && (
              <div className="space-y-3.5">
                <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/75 via-white to-indigo-50/50 p-4 dark:border-cyan-400/20 dark:from-[#11243C]/90 dark:via-[#0E2036] dark:to-[#141F42]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-sky-600 dark:text-cyan-300">
                        Hedef Kampüs Noktası
                      </p>
                      <p className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                        {location.name}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {location.coordinates.lat.toFixed(4)}° K,{" "}
                        {location.coordinates.lng.toFixed(4)}° D
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 border-sky-200 bg-white text-sky-700 dark:border-cyan-400/25 dark:bg-[#07111F] dark:text-cyan-300"
                    >
                      ≤ {allowedRadius}m
                    </Badge>
                  </div>

                  {/* Mesafe Sonucu */}
                  {geoState === "ready" && geoDistance !== null && (
                    <div
                      className={cn(
                        "mt-3.5 rounded-2xl border p-3 text-xs leading-relaxed",
                        geoDistance <= allowedRadius
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                          : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200"
                      )}
                    >
                      <p className="font-bold">
                        Hedefe ölçülen mesafe: {formatDistance(geoDistance)}
                      </p>
                      {geoDistance <= allowedRadius ? (
                        <p className="mt-0.5">
                          Harika! Doğrulama alanı içindesin. Check-in işlemini
                          hemen onaylayabilirsin.
                        </p>
                      ) : (
                        <p className="mt-0.5">
                          Gerçek check-in için {allowedRadius}m içinde
                          olmalısın. Kampüs dışından deniyorsan aşağıdaki
                          simülasyon butonuyla doğrulamayı tamamlayabilirsin.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Konum Hatası */}
                  {geoState === "error" && geoError && (
                    <div className="mt-3.5 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                      <p>{geoError}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  {geoState === "ready" &&
                  geoDistance !== null &&
                  geoDistance <= allowedRadius ? (
                    <Button
                      type="button"
                      onClick={handleConfirmRealGeo}
                      className="flex-1 rounded-2xl bg-emerald-600 font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Konum Check-in Onayla
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCheckGeo}
                      disabled={geoState === "locating"}
                      className="flex-1 rounded-2xl border-sky-200 text-slate-700 hover:bg-sky-50 dark:border-cyan-400/25 dark:bg-[#11243C]/90 dark:text-cyan-200 dark:hover:bg-[#162F4D]"
                    >
                      {geoState === "locating" ? (
                        <Loader2 className="h-4 w-4 animate-spin text-sky-600 dark:text-cyan-300" />
                      ) : (
                        <Navigation className="h-4 w-4 text-sky-600 dark:text-cyan-300" />
                      )}
                      {geoState === "locating"
                        ? "Konum Alınıyor..."
                        : "GPS ile Konumumu Kontrol Et"}
                    </Button>
                  )}

                  <Button
                    type="button"
                    onClick={handleSimulateGeo}
                    className="flex-1 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
                  >
                    <Compass className="h-4 w-4" />
                    Konumu Doğrula (Simüle Et)
                  </Button>
                </div>
              </div>
            )}

            {/* ==================== AKSİYON MODU ==================== */}
            {subTask.verificationType === "action" && (
              <div className="space-y-4">
                {/* Barkod Giriş Kartı (örn. Kütüphane Kitap Ödünç) */}
                {hasBarcode && (
                  <div className="space-y-2.5 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/75 to-indigo-50/45 p-4 dark:border-cyan-400/20 dark:from-[#11243C]/90 dark:to-[#141F42]">
                    <label
                      htmlFor="verifier-barcode-input"
                      className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200"
                    >
                      <Barcode className="h-4 w-4 text-sky-600 dark:text-cyan-300" />
                      Kitap / İşlem Barkodu
                    </label>
                    <Input
                      id="verifier-barcode-input"
                      type="text"
                      placeholder={
                        subTask.meta?.barcodePrompt ?? `Örn. ${sampleBarcode}`
                      }
                      value={barcodeInput}
                      onChange={(e) => {
                        setBarcodeInput(e.target.value);
                        if (barcodeError) setBarcodeError(null);
                      }}
                    />
                    {barcodeError && (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-300">
                        {barcodeError}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-300">
                        Örnek barkod:{" "}
                        <code className="rounded-md border border-sky-100 bg-white px-1.5 py-0.5 font-mono font-semibold text-sky-800 dark:border-cyan-400/25 dark:bg-[#07111F] dark:text-cyan-300">
                          {sampleBarcode}
                        </code>
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={handleSimulateBarcode}
                        className="rounded-xl bg-sky-100 font-semibold text-sky-800 hover:bg-sky-200/80 dark:bg-cyan-500/20 dark:text-cyan-200 dark:hover:bg-cyan-500/30"
                      >
                        <Barcode className="h-3.5 w-3.5" />
                        Barkod Okutmayı Simüle Et
                      </Button>
                    </div>
                  </div>
                )}

                {/* İnteraktif Kurallar Listesi (örn. Havuz / Kütüphane) */}
                {hasRules && (
                  <div className="space-y-2.5 rounded-2xl border border-sky-100 bg-sky-50/60 p-4 dark:border-cyan-400/20 dark:bg-[#11243C]/85">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                        Okuyup Onaylaman Gereken Kurallar
                      </p>
                      {!allRulesChecked && (
                        <button
                          type="button"
                          onClick={() => {
                            const next: Record<number, boolean> = {};
                            rulesList.forEach((_, i) => {
                              next[i] = true;
                            });
                            setCheckedRules(next);
                          }}
                          className="text-xs font-semibold text-sky-700 underline underline-offset-2 hover:text-sky-900 dark:text-cyan-300 dark:hover:text-cyan-200"
                        >
                          Tümünü İşaretle
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {rulesList.map((rule, index) => {
                        const isChecked = Boolean(checkedRules[index]);
                        return (
                          <button
                            key={index}
                            type="button"
                            onClick={() =>
                              setCheckedRules((prev) => ({
                                ...prev,
                                [index]: !prev[index],
                              }))
                            }
                            aria-pressed={isChecked}
                            className={cn(
                              "flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left text-xs leading-relaxed transition-colors",
                              isChecked
                                ? "border-emerald-300 bg-emerald-50/85 text-emerald-950 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-100"
                                : "border-sky-100 bg-white text-slate-700 hover:border-sky-300 dark:border-cyan-400/20 dark:bg-[#0B192C] dark:text-slate-200 dark:hover:border-cyan-400/40"
                            )}
                          >
                            <span
                              className={cn(
                                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors",
                                isChecked
                                  ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500"
                                  : "border-sky-300 bg-white dark:border-cyan-400/40 dark:bg-[#07111F]"
                              )}
                            >
                              {isChecked && <Check className="h-3 w-3" />}
                            </span>
                            <span>{rule}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Standart Fiziksel Aksiyon Kartı */}
                {!hasBarcode && !hasRules && (
                  <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4 text-sm text-slate-700 dark:border-cyan-400/20 dark:bg-[#11243C]/85 dark:text-slate-200">
                    Mekandaki fiziksel adımı tamamladıysan aşağıdaki buton ile
                    onaylayıp{" "}
                    <strong className="text-sky-800 dark:text-cyan-300">
                      +{subTask.points} Ege Puan
                    </strong>{" "}
                    kazanabilirsin.
                  </div>
                )}

                <Button
                  type="button"
                  size="lg"
                  onClick={handleSubmitAction}
                  disabled={hasRules && !allRulesChecked}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {subTask.meta?.actionButtonLabel ??
                    "Görevi Onayla ve Tamamla"}
                </Button>
              </div>
            )}

            {/* ==================== OYLAMA MODU ==================== */}
            {subTask.verificationType === "vote" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                    Favori Seçeneğini İşaretle
                  </p>
                  <div className="space-y-2">
                    {voteOptions.map((option) => {
                      const isPicked = selectedVote === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSelectedVote(option)}
                          aria-pressed={isPicked}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left text-sm font-medium transition-all",
                            isPicked
                              ? "border-sky-400 bg-sky-50 text-sky-900 shadow-sm dark:border-cyan-400/50 dark:bg-cyan-500/15 dark:text-cyan-100"
                              : "border-sky-100 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50/50 dark:border-cyan-400/20 dark:bg-[#11243C]/85 dark:text-slate-200 dark:hover:border-cyan-400/40 dark:hover:bg-[#162F4D]"
                          )}
                        >
                          <span>{option}</span>
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                              isPicked
                                ? "border-sky-600 bg-sky-600 text-white dark:border-cyan-400 dark:bg-cyan-500"
                                : "border-slate-300 bg-white dark:border-cyan-400/35 dark:bg-[#07111F]"
                            )}
                          >
                            {isPicked && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 1-5 Yıldız Değerlendirmesi */}
                <div className="rounded-2xl border border-amber-100 bg-amber-50/45 p-3.5 dark:border-amber-400/25 dark:bg-amber-500/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                      Memnuniyet Puanın
                    </span>
                    <Badge
                      variant="gold"
                      className="border border-amber-200 bg-amber-50 text-[11px] text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/20 dark:text-amber-200"
                    >
                      {rating}/5 • {RATING_LABELS[rating]}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const isFilled = starValue <= rating;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          aria-label={`${starValue} yıldız`}
                          className="rounded-xl p-1.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <Star
                            className={cn(
                              "h-7 w-7 transition-colors",
                              isFilled
                                ? "fill-amber-400 text-amber-500 dark:text-amber-300"
                                : "text-slate-200 dark:text-slate-600"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Button
                  type="button"
                  size="lg"
                  onClick={handleSubmitVote}
                  disabled={!selectedVote}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] font-bold text-white shadow-sm hover:brightness-105"
                >
                  <Vote className="h-4 w-4" />
                  Oyu Gönder ve Tamamla
                </Button>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="mt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-[#11243C] dark:hover:text-cyan-200"
          >
            {verifiedMessage ? "Kapat" : "Vazgeç"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
