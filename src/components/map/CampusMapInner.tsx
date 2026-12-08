"use client";

import React, { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Lock,
  Sparkles,
} from "lucide-react";
import { BORNOVA_CAMPUS_CENTER, getMonthChapter } from "@/data/quests";
import type {
  CampusLocation,
  LocationProgress,
  MonthNumber,
} from "@/types/quest";

export interface CampusMapInnerProps {
  locations: CampusLocation[];
  locationProgressMap: Record<string, LocationProgress>;
  currentActiveMonth: MonthNumber;
  focusedLocationId?: string | null;
  userPosition?: [number, number] | null;
  recenterNonce?: number;
  onSelectLocation?: (month: MonthNumber, locationId: string) => void;
  onFocusLocation?: (locationId: string) => void;
}

type PinState = "locked" | "active" | "completed";

function getPinState(
  progress?: LocationProgress,
  isFutureMonth = false
): PinState {
  if (isFutureMonth || !progress || !progress.riddleSolved) return "locked";
  if (progress.isCompleted) return "completed";
  return "active";
}

function createLocationDivIcon(
  state: PinState,
  month: MonthNumber,
  isFocused: boolean
): L.DivIcon {
  const width = isFocused ? 40 : 30;
  const height = isFocused ? 49 : 37;
  const anchorX = Math.round(width / 2);
  const anchorY = Math.round((50 / 54) * height);

  const fillColor =
    state === "completed"
      ? "#059669"
      : state === "active"
        ? "#0EA5E9"
        : "#4F46E5";

  const haloColor =
    state === "completed"
      ? "rgba(245, 158, 11, 0.3)"
      : state === "active"
        ? "rgba(14, 165, 233, 0.32)"
        : "rgba(99, 102, 241, 0.28)";

  const haloStroke =
    state === "completed"
      ? "#F59E0B"
      : state === "active"
        ? "#38BDF8"
        : "#6366F1";

  const badgeBg =
    state === "completed"
      ? "#F59E0B"
      : state === "active"
        ? "#4338CA"
        : "#E0F2FE";

  const badgeTextColor = state === "locked" ? "#0369A1" : "#FFFFFF";
  const badgeText = state === "completed" ? "★" : String(month);

  const innerIconMarkup =
    state === "completed"
      ? `<path d="M16.5 21.2 20.2 24.8 27.8 17" fill="none" stroke="#FFFFFF" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" />`
      : state === "active"
        ? `<circle cx="22" cy="20.5" r="6.8" fill="none" stroke="#FFFFFF" stroke-width="2" />
           <polygon points="25.2 17.3 23.6 22.1 18.8 23.7 20.4 18.9" fill="#FFFFFF" fill-opacity="0.92" />`
        : `<rect x="16.5" y="19.5" width="11" height="8.5" rx="1.8" fill="none" stroke="#FFFFFF" stroke-width="2" />
           <path d="M19 19.5V16.8a3 3 0 0 1 6 0v2.7" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />`;

  const showHalo = state === "active" || isFocused;
  const shadowCss =
    state === "completed"
      ? "drop-shadow(0 6px 10px rgba(5, 150, 105, 0.36))"
      : state === "active"
        ? "drop-shadow(0 6px 12px rgba(14, 165, 233, 0.44))"
        : "drop-shadow(0 5px 10px rgba(79, 70, 229, 0.34))";

  const html = `
    <div class="ege-map-pin-inner" style="position:relative;width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center;filter:${shadowCss};">
      <svg width="${width}" height="${height}" viewBox="0 0 44 54" overflow="visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${
          showHalo
            ? `<circle cx="22" cy="20.5" r="20.5" fill="${haloColor}" stroke="${haloStroke}" stroke-width="${isFocused ? "1.8" : "1.2"}" stroke-opacity="0.7" />`
            : ""
        }
        ${
          state === "completed"
            ? `<path d="M22 3.2C12.1 3.2 4.2 11.1 4.2 21C4.2 29.2 10.6 38.2 22 50.8C33.4 38.2 39.8 29.2 39.8 21C39.8 11.1 31.9 3.2 22 3.2Z" fill="#F59E0B" />`
            : ""
        }
        <path
          d="M22 4.5C12.8 4.5 5.4 11.9 5.4 21C5.4 28.7 11.4 37.3 22 49.4C32.6 37.3 38.6 28.7 38.6 21C38.6 11.9 31.2 4.5 22 4.5Z"
          fill="${fillColor}"
          stroke="#FFFFFF"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
        <circle cx="17.5" cy="15.5" r="7.5" fill="#FFFFFF" fill-opacity="0.14" />
        ${innerIconMarkup}
        <circle cx="34.5" cy="9.5" r="7.5" fill="${badgeBg}" stroke="#FFFFFF" stroke-width="1.8" />
        <text
          x="34.5"
          y="12.5"
          text-anchor="middle"
          fill="${badgeTextColor}"
          font-size="8.5"
          font-weight="800"
          font-family="system-ui, -apple-system, sans-serif"
        >${badgeText}</text>
      </svg>
    </div>
  `;

  return L.divIcon({
    className: "ege-map-pin",
    html,
    iconSize: [width, height],
    iconAnchor: [anchorX, anchorY],
    popupAnchor: [0, -(anchorY - 4)],
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "ege-map-pin",
    html: `
      <div class="ege-map-pin-inner" style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(14,165,233,0.28);border:1.5px solid rgba(14,165,233,0.7);"></span>
        <span style="position:relative;width:13px;height:13px;border-radius:9999px;background:#0EA5E9;border:2.5px solid #FFFFFF;box-shadow:0 2px 8px rgba(14,165,233,0.5);"></span>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

interface MapControllerProps {
  locations: CampusLocation[];
  focusedLocationId?: string | null;
  userPosition?: [number, number] | null;
  recenterNonce?: number;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
}

function MapController({
  locations,
  focusedLocationId,
  userPosition,
  recenterNonce = 0,
  markerRefs,
}: MapControllerProps) {
  const map = useMap();
  const hasInitializedBoundsRef = useRef(false);

  // Fit bounds on initial load when no specific location is focused
  useEffect(() => {
    if (hasInitializedBoundsRef.current) return;
    if (focusedLocationId) {
      hasInitializedBoundsRef.current = true;
      return;
    }
    if (locations.length === 0) return;

    const bounds = L.latLngBounds(
      locations.map(
        (loc) => [loc.coordinates.lat, loc.coordinates.lng] as [number, number]
      )
    );
    map.fitBounds(bounds, {
      padding: [46, 46],
      maxZoom: 16,
      animate: false,
    });
    hasInitializedBoundsRef.current = true;
  }, [focusedLocationId, locations, map]);

  useEffect(() => {
    if (!focusedLocationId) return;
    const target = locations.find((loc) => loc.id === focusedLocationId);
    if (!target) return;

    hasInitializedBoundsRef.current = true;
    const targetZoom = Math.max(map.getZoom(), 16);
    const targetPt = map.project(
      [target.coordinates.lat, target.coordinates.lng],
      targetZoom
    );
    const shiftedCenter = map.unproject(
      targetPt.subtract([0, 160]),
      targetZoom
    );

    const openFocusedPopup = () => {
      const marker = markerRefs.current[focusedLocationId];
      if (marker) {
        marker.openPopup();
      }
    };

    if (map.getCenter().distanceTo(shiftedCenter) < 4) {
      openFocusedPopup();
      return;
    }

    map.once("moveend", openFocusedPopup);
    map.flyTo(shiftedCenter, targetZoom, {
      duration: 0.55,
    });

    return () => {
      map.off("moveend", openFocusedPopup);
    };
  }, [focusedLocationId, locations, map, markerRefs]);

  useEffect(() => {
    if (!userPosition) return;
    map.flyTo(userPosition, 17, { duration: 0.75 });
  }, [userPosition, map]);

  useEffect(() => {
    if (recenterNonce <= 0) return;
    if (locations.length > 0) {
      const bounds = L.latLngBounds(
        locations.map(
          (loc) => [loc.coordinates.lat, loc.coordinates.lng] as [number, number]
        )
      );
      map.fitBounds(bounds, {
        padding: [46, 46],
        maxZoom: 16,
        animate: true,
      });
      return;
    }
    map.flyTo([BORNOVA_CAMPUS_CENTER.lat, BORNOVA_CAMPUS_CENTER.lng], 16, {
      duration: 0.7,
    });
  }, [recenterNonce, locations, map]);

  return null;
}

export default function CampusMapInner({
  locations,
  locationProgressMap,
  currentActiveMonth,
  focusedLocationId,
  userPosition,
  recenterNonce = 0,
  onSelectLocation,
  onFocusLocation,
}: CampusMapInnerProps) {
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  const userIcon = useMemo(() => createUserLocationIcon(), []);

  const campusCenter: [number, number] = useMemo(
    () => [BORNOVA_CAMPUS_CENTER.lat, BORNOVA_CAMPUS_CENTER.lng],
    []
  );

  const autoPanPaddingTopLeft = useMemo(() => L.point(18, 24), []);
  const autoPanPaddingBottomRight = useMemo(() => L.point(18, 18), []);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={campusCenter}
        zoom={16}
        minZoom={14}
        maxZoom={19}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıda bulunanlar'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Bornova Kampüsü kapsama çemberi */}
        <Circle
          center={campusCenter}
          radius={1180}
          pathOptions={{
            color: "#0EA5E9",
            weight: 2,
            dashArray: "6 6",
            fillColor: "#38BDF8",
            fillOpacity: 0.08,
          }}
        />

        <MapController
          locations={locations}
          focusedLocationId={focusedLocationId}
          userPosition={userPosition}
          recenterNonce={recenterNonce}
          markerRefs={markerRefs}
        />

        {/* Kullanıcının anlık konumu */}
        {userPosition && (
          <Marker position={userPosition} icon={userIcon} zIndexOffset={1200}>
            <Popup
              autoPan={true}
              autoPanPaddingTopLeft={autoPanPaddingTopLeft}
              autoPanPaddingBottomRight={autoPanPaddingBottomRight}
            >
              <div className="bg-white p-3 text-slate-800 dark:bg-[#0C1B2E] dark:text-slate-100">
                <p className="font-display text-sm font-bold text-[#3B429F] dark:text-cyan-300">
                  Mevcut Konumun
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-300">
                  Bornova Kampüsü keşif haritasında konumun işaretlendi.
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Kampüs görev noktaları */}
        {locations.map((loc) => {
          const progress = locationProgressMap[loc.id];
          const isFutureMonth = loc.month > currentActiveMonth;
          const state = getPinState(progress, isFutureMonth);
          const isFocused = focusedLocationId === loc.id;
          const isLocked = state === "locked";
          const isCompleted = state === "completed";
          const completedTasks = isFutureMonth
            ? 0
            : (progress?.completedSubTaskIds.length ?? 0);
          const totalTasks = progress?.totalSubTasks ?? loc.subTasks.length;
          const chapter = getMonthChapter(loc.month);
          const progressPct =
            totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          const icon = createLocationDivIcon(state, loc.month, isFocused);

          return (
            <Marker
              key={loc.id}
              position={[loc.coordinates.lat, loc.coordinates.lng]}
              icon={icon}
              zIndexOffset={isFocused ? 1000 : state === "active" ? 500 : 0}
              ref={(ref) => {
                markerRefs.current[loc.id] = ref;
              }}
              eventHandlers={{
                click: () => {
                  onFocusLocation?.(loc.id);
                },
              }}
            >
              <Popup
                maxWidth={276}
                minWidth={240}
                autoPan={true}
                autoPanPaddingTopLeft={autoPanPaddingTopLeft}
                autoPanPaddingBottomRight={autoPanPaddingBottomRight}
              >
                <div className="max-h-[360px] w-[256px] overflow-y-auto overflow-x-hidden bg-white text-slate-800 dark:bg-[#0C1B2E] dark:text-slate-100 sm:w-[272px]">
                  {/* Ferah, Işıltılı Popup Başlığı */}
                  <div
                    className={
                      isCompleted
                        ? "border-b border-emerald-100 bg-gradient-to-r from-emerald-50 via-teal-50/80 to-amber-50/60 px-3 py-2 dark:border-emerald-400/25 dark:from-emerald-950/60 dark:via-[#0C1B2E] dark:to-amber-950/40"
                        : isLocked
                          ? "border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-sky-50/70 to-white px-3 py-2 dark:border-indigo-400/25 dark:from-indigo-950/60 dark:via-[#0C1B2E] dark:to-[#11243C]"
                          : "border-b border-sky-100 bg-gradient-to-r from-sky-50 via-cyan-50/80 to-indigo-50/60 px-3 py-2 dark:border-cyan-400/25 dark:from-cyan-950/55 dark:via-[#0C1B2E] dark:to-indigo-950/45"
                    }
                  >
                    <div className="flex flex-wrap items-center gap-1 pr-6">
                      <span
                        className={
                          isCompleted
                            ? "inline-flex items-center rounded-full bg-emerald-100/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : isLocked
                              ? "inline-flex items-center rounded-full bg-indigo-100/90 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                              : "inline-flex items-center rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-200"
                        }
                      >
                        {loc.category}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-sky-100 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-cyan-400/20 dark:bg-[#11243C] dark:text-slate-200">
                        Ay {loc.month} • {chapter.name}
                      </span>
                    </div>

                    <h4 className="mt-1.5 font-display text-sm font-bold leading-snug text-slate-900 dark:text-slate-100">
                      {isFutureMonth
                        ? `Gelecek Ay (Ay ${loc.month}) • Kilitli`
                        : isLocked
                          ? `Kilitli Mekan (Ay ${loc.month})`
                          : loc.name}
                    </h4>

                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
                          <span>
                            Tamamlandı • {completedTasks}/{totalTasks} görev
                          </span>
                        </span>
                      ) : isFutureMonth ? (
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-300">
                          <Lock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-300" />
                          <span>Aktif Ay Değil • Kilitli</span>
                        </span>
                      ) : isLocked ? (
                        <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-200">
                          <Lock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-300" />
                          <span>Kilitli • Bilmeceyi Çöz (+{loc.riddle.points} puan)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sky-700 dark:text-cyan-300">
                          <Compass className="h-3.5 w-3.5 text-sky-600 dark:text-cyan-300" />
                          <span>
                            Devam Ediyor • {completedTasks}/{totalTasks} görev
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Popup İçeriği */}
                  <div className="space-y-2 p-2.5">
                    {/* Görev İlerleme Çubuğu */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <span>Mekan İlerlemesi</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {isFutureMonth
                            ? "Gelecek Ay • Kilitli"
                            : isLocked
                              ? "Aşama 1: Bilmece"
                              : `${completedTasks}/${totalTasks} görev`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100/80 dark:bg-[#11243C]">
                        <div
                          className={
                            isCompleted
                              ? "h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all"
                              : isLocked
                                ? "h-full rounded-full bg-indigo-400"
                                : "h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#4338CA] transition-all"
                          }
                          style={{
                            width: isFutureMonth
                              ? "0%"
                              : isLocked
                                ? "10%"
                                : `${Math.max(progressPct, 20)}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* 360° Önizleme Bilgisi veya Kilit İpucu */}
                    {isFutureMonth ? (
                      <div className="rounded-2xl border border-indigo-100/90 bg-slate-50/90 p-2 text-xs leading-relaxed text-slate-600 dark:border-indigo-400/25 dark:bg-[#11243C]/90 dark:text-slate-300">
                        <div className="mb-0.5 flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
                          <Lock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-300" />
                          <span>Gelecek Ay Durağı ({loc.category})</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          Bu nokta Ay {loc.month} bölümüne aittir. Önce aktif ayı
                          (Ay {currentActiveMonth}) tamamladığında açılır.
                        </p>
                      </div>
                    ) : isLocked ? (
                      <div className="rounded-2xl border border-sky-100 bg-sky-50/75 p-2 text-xs leading-relaxed text-slate-700 dark:border-cyan-400/20 dark:bg-[#11243C]/90 dark:text-slate-200">
                        <div className="mb-0.5 flex items-center gap-1 font-semibold text-sky-800 dark:text-cyan-300">
                          <Sparkles className="h-3.5 w-3.5 text-[#0EA5E9] dark:text-cyan-300" />
                          <span>Gizli Kampüs Durağı</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          Bu <strong>{loc.category}</strong> noktasının gerçek adını ve
                          saha görevlerini açmak için Ay {loc.month} bilmecesini çöz!
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-2 text-[11px] leading-relaxed text-slate-700 dark:border-cyan-400/20 dark:bg-[#11243C]/90 dark:text-slate-200">
                        <p className="font-semibold text-sky-900 dark:text-cyan-300">360° Kampüs Notu</p>
                        <p className="mt-0.5 line-clamp-2 text-slate-600 dark:text-slate-300">{loc.previewFact}</p>
                      </div>
                    )}

                    {/* Aksiyon Butonları */}
                    <div className="flex flex-col gap-1.5 pt-0.5">
                      {isFutureMonth ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-400 dark:border-cyan-400/15 dark:bg-[#11243C]/60 dark:text-slate-500"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          <span>Aktif Ay Değil • Kilitli</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectLocation?.(loc.month, loc.id)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98]"
                        >
                          <span>{isLocked ? "Bilmeceye & Göreve Git" : "Göreve Git"}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {!isFutureMonth && (
                        <a
                          href={loc.ege360Url || "https://www.ege360.ege.edu.tr/"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-sky-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-sky-800 transition-colors hover:border-sky-300 hover:bg-sky-50 dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-cyan-200 dark:hover:border-cyan-400/45 dark:hover:bg-cyan-500/15"
                        >
                          <ExternalLink className="h-3 w-3 text-[#0EA5E9] dark:text-cyan-300" />
                          <span>Ege 360° Sanal Turda İncele</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
