"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Box, Layers } from "lucide-react";
import { useGame } from "@/context/GameContext";
import { BORNOVA_CAMPUS_CENTER, getMonthChapter } from "@/data/quests";
import { Button } from "@/components/ui/button";
import type {
  CampusLocation,
  LocationProgress,
  MonthNumber,
} from "@/types/quest";

export interface CampusMap3DProps {
  locations: CampusLocation[];
  locationProgressMap: Record<string, LocationProgress>;
  currentActiveMonth: MonthNumber;
  focusedLocationId?: string | null;
  userPosition?: [number, number] | null;
  recenterNonce?: number;
  onSelectLocation?: (month: MonthNumber, locationId: string) => void;
  onFocusLocation?: (locationId: string) => void;
  onFallbackTo2D?: () => void;
}

type PinState = "locked" | "active" | "completed";

const LIBERTY_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const CAMPUS_CIRCLE_SOURCE_ID = "ege-campus-circle-source";
const CAMPUS_CIRCLE_FILL_LAYER_ID = "ege-campus-circle-fill";
const CAMPUS_CIRCLE_LINE_LAYER_ID = "ege-campus-circle-line";
const CAMPUS_RADIUS_METERS = 1180;

function getPinState(
  progress?: LocationProgress,
  isFutureMonth = false
): PinState {
  if (isFutureMonth || !progress || !progress.riddleSolved) return "locked";
  if (progress.isCompleted) return "completed";
  return "active";
}

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const hasContextClass = Boolean(
      window.WebGL2RenderingContext || window.WebGLRenderingContext
    );
    if (!hasContextClass) return false;
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function createCampusCircleGeoJSON(
  centerLng: number,
  centerLat: number,
  radiusMeters: number,
  steps = 64
): GeoJSON.FeatureCollection<GeoJSON.Polygon> {
  const coords: [number, number][] = [];
  const latRad = (centerLat * Math.PI) / 180;
  const degLat = radiusMeters / 111320;
  const degLng = radiusMeters / (111320 * Math.cos(latRad));

  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * 2 * Math.PI;
    coords.push([
      centerLng + degLng * Math.cos(angle),
      centerLat + degLat * Math.sin(angle),
    ]);
  }

  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [coords],
        },
      },
    ],
  };
}

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>
): SVGElementTagNameMap[K] {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  return el;
}

function createLocationMarkerElement(
  locationName: string,
  state: PinState,
  month: MonthNumber,
  isFocused: boolean
): HTMLButtonElement {
  const width = isFocused ? 40 : 30;
  const height = isFocused ? 49 : 37;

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

  const shadowCss =
    state === "completed"
      ? "drop-shadow(0 6px 10px rgba(5, 150, 105, 0.36))"
      : state === "active"
        ? "drop-shadow(0 6px 12px rgba(14, 165, 233, 0.44))"
        : "drop-shadow(0 5px 10px rgba(79, 70, 229, 0.34))";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "ege-map-pin cursor-pointer border-0 bg-transparent p-0";
  button.setAttribute("aria-label", `${locationName} (Ay ${month})`);
  button.style.width = `${width}px`;
  button.style.height = `${height}px`;
  button.style.zIndex = isFocused ? "15" : state === "active" ? "10" : "5";

  const inner = document.createElement("div");
  inner.className = "ege-map-pin-inner";
  inner.style.position = "relative";
  inner.style.width = `${width}px`;
  inner.style.height = `${height}px`;
  inner.style.display = "flex";
  inner.style.alignItems = "center";
  inner.style.justifyContent = "center";
  inner.style.filter = shadowCss;

  const svg = createSvgElement("svg", {
    width: String(width),
    height: String(height),
    viewBox: "0 0 44 54",
    overflow: "visible",
    "aria-hidden": "true",
  });

  if (state === "active" || isFocused) {
    svg.appendChild(
      createSvgElement("circle", {
        cx: "22",
        cy: "20.5",
        r: "20.5",
        fill: haloColor,
        stroke: haloStroke,
        "stroke-width": isFocused ? "1.8" : "1.2",
        "stroke-opacity": "0.7",
      })
    );
  }

  if (state === "completed") {
    svg.appendChild(
      createSvgElement("path", {
        d: "M22 3.2C12.1 3.2 4.2 11.1 4.2 21C4.2 29.2 10.6 38.2 22 50.8C33.4 38.2 39.8 29.2 39.8 21C39.8 11.1 31.9 3.2 22 3.2Z",
        fill: "#F59E0B",
      })
    );
  }

  svg.appendChild(
    createSvgElement("path", {
      d: "M22 4.5C12.8 4.5 5.4 11.9 5.4 21C5.4 28.7 11.4 37.3 22 49.4C32.6 37.3 38.6 28.7 38.6 21C38.6 11.9 31.2 4.5 22 4.5Z",
      fill: fillColor,
      stroke: "#FFFFFF",
      "stroke-width": "2.5",
      "stroke-linejoin": "round",
    })
  );

  svg.appendChild(
    createSvgElement("circle", {
      cx: "17.5",
      cy: "15.5",
      r: "7.5",
      fill: "#FFFFFF",
      "fill-opacity": "0.14",
    })
  );

  if (state === "completed") {
    svg.appendChild(
      createSvgElement("path", {
        d: "M16.5 21.2 20.2 24.8 27.8 17",
        fill: "none",
        stroke: "#FFFFFF",
        "stroke-width": "2.7",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      })
    );
  } else if (state === "active") {
    svg.appendChild(
      createSvgElement("circle", {
        cx: "22",
        cy: "20.5",
        r: "6.8",
        fill: "none",
        stroke: "#FFFFFF",
        "stroke-width": "2",
      })
    );
    svg.appendChild(
      createSvgElement("polygon", {
        points: "25.2 17.3 23.6 22.1 18.8 23.7 20.4 18.9",
        fill: "#FFFFFF",
        "fill-opacity": "0.92",
      })
    );
  } else {
    svg.appendChild(
      createSvgElement("rect", {
        x: "16.5",
        y: "19.5",
        width: "11",
        height: "8.5",
        rx: "1.8",
        fill: "none",
        stroke: "#FFFFFF",
        "stroke-width": "2",
      })
    );
    svg.appendChild(
      createSvgElement("path", {
        d: "M19 19.5V16.8a3 3 0 0 1 6 0v2.7",
        fill: "none",
        stroke: "#FFFFFF",
        "stroke-width": "2",
        "stroke-linecap": "round",
      })
    );
  }

  svg.appendChild(
    createSvgElement("circle", {
      cx: "34.5",
      cy: "9.5",
      r: "7.5",
      fill: badgeBg,
      stroke: "#FFFFFF",
      "stroke-width": "1.8",
    })
  );

  const labelEl = createSvgElement("text", {
    x: "34.5",
    y: "12.5",
    "text-anchor": "middle",
    fill: badgeTextColor,
    "font-size": "8.5",
    "font-weight": "800",
    "font-family": "system-ui, -apple-system, sans-serif",
  });
  labelEl.textContent = badgeText;
  svg.appendChild(labelEl);

  inner.appendChild(svg);
  button.appendChild(inner);
  return button;
}

function createUserLocationElement(): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.className = "ege-map-pin-inner";
  wrapper.style.position = "relative";
  wrapper.style.width = "28px";
  wrapper.style.height = "28px";
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "center";
  wrapper.style.justifyContent = "center";

  const halo = document.createElement("span");
  halo.style.position = "absolute";
  halo.style.inset = "0";
  halo.style.borderRadius = "9999px";
  halo.style.background = "rgba(14,165,233,0.28)";
  halo.style.border = "1.5px solid rgba(14,165,233,0.7)";

  const dot = document.createElement("span");
  dot.style.position = "relative";
  dot.style.width = "13px";
  dot.style.height = "13px";
  dot.style.borderRadius = "9999px";
  dot.style.background = "#0EA5E9";
  dot.style.border = "2.5px solid #FFFFFF";
  dot.style.boxShadow = "0 2px 8px rgba(14,165,233,0.5)";

  wrapper.appendChild(halo);
  wrapper.appendChild(dot);
  return wrapper;
}

function buildUserPopupNode(): HTMLDivElement {
  const box = document.createElement("div");
  box.className = "bg-white p-3 text-slate-800 dark:bg-[#0C1B2E] dark:text-slate-100";

  const title = document.createElement("p");
  title.className =
    "font-display text-sm font-bold text-[#3B429F] dark:text-cyan-300";
  title.textContent = "Mevcut Konumun";

  const sub = document.createElement("p");
  sub.className = "mt-0.5 text-xs text-slate-500 dark:text-slate-300";
  sub.textContent = "Bornova Kampüsü 3D haritasında konumun işaretlendi.";

  box.appendChild(title);
  box.appendChild(sub);
  return box;
}

function buildLocationPopupNode(params: {
  loc: CampusLocation;
  progress?: LocationProgress;
  currentActiveMonth: MonthNumber;
  onSelectLocation?: (month: MonthNumber, locationId: string) => void;
}): HTMLDivElement {
  const { loc, progress, currentActiveMonth, onSelectLocation } = params;
  const isFutureMonth = loc.month > currentActiveMonth;
  const state = getPinState(progress, isFutureMonth);
  const isLocked = state === "locked";
  const isCompleted = state === "completed";
  const completedTasks = isFutureMonth
    ? 0
    : (progress?.completedSubTaskIds.length ?? 0);
  const totalTasks = progress?.totalSubTasks ?? loc.subTasks.length;
  const chapter = getMonthChapter(loc.month);
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const root = document.createElement("div");
  root.className =
    "max-h-[360px] w-[256px] overflow-y-auto overflow-x-hidden bg-white text-slate-800 dark:bg-[#0C1B2E] dark:text-slate-100 sm:w-[272px]";

  // Header
  const header = document.createElement("div");
  header.className = isCompleted
    ? "border-b border-emerald-100 bg-gradient-to-r from-emerald-50 via-teal-50/80 to-amber-50/60 px-3 py-2 dark:border-emerald-400/25 dark:from-emerald-950/60 dark:via-[#0C1B2E] dark:to-amber-950/40"
    : isLocked
      ? "border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-sky-50/70 to-white px-3 py-2 dark:border-indigo-400/25 dark:from-indigo-950/60 dark:via-[#0C1B2E] dark:to-[#11243C]"
      : "border-b border-sky-100 bg-gradient-to-r from-sky-50 via-cyan-50/80 to-indigo-50/60 px-3 py-2 dark:border-cyan-400/25 dark:from-cyan-950/55 dark:via-[#0C1B2E] dark:to-indigo-950/45";

  const pillsRow = document.createElement("div");
  pillsRow.className = "flex flex-wrap items-center gap-1 pr-6";

  const catPill = document.createElement("span");
  catPill.className = isCompleted
    ? "inline-flex items-center rounded-full bg-emerald-100/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
    : isLocked
      ? "inline-flex items-center rounded-full bg-indigo-100/90 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
      : "inline-flex items-center rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-200";
  catPill.textContent = loc.category;

  const monthPill = document.createElement("span");
  monthPill.className =
    "inline-flex items-center rounded-full border border-sky-100 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-cyan-400/20 dark:bg-[#11243C] dark:text-slate-200";
  monthPill.textContent = `Ay ${loc.month} • ${chapter.name}`;

  pillsRow.appendChild(catPill);
  pillsRow.appendChild(monthPill);

  const heading = document.createElement("h4");
  heading.className =
    "mt-1.5 font-display text-sm font-bold leading-snug text-slate-900 dark:text-slate-100";
  heading.textContent = isFutureMonth
    ? `Gelecek Ay (Ay ${loc.month}) • Kilitli`
    : isLocked
      ? `Kilitli Mekan (Ay ${loc.month})`
      : loc.name;

  const statusLine = document.createElement("div");
  statusLine.className = "mt-0.5 text-[11px] font-medium";
  const statusSpan = document.createElement("span");
  if (isCompleted) {
    statusSpan.className = "text-emerald-700 dark:text-emerald-300";
    statusSpan.textContent = `✓ Tamamlandı • ${completedTasks}/${totalTasks} görev`;
  } else if (isFutureMonth) {
    statusSpan.className = "text-indigo-600 dark:text-indigo-300";
    statusSpan.textContent = "Aktif Ay Değil • Kilitli";
  } else if (isLocked) {
    statusSpan.className = "text-indigo-700 dark:text-indigo-200";
    statusSpan.textContent = `Kilitli • Bilmeceyi Çöz (+${loc.riddle.points} puan)`;
  } else {
    statusSpan.className = "text-sky-700 dark:text-cyan-300";
    statusSpan.textContent = `Devam Ediyor • ${completedTasks}/${totalTasks} görev`;
  }
  statusLine.appendChild(statusSpan);

  header.appendChild(pillsRow);
  header.appendChild(heading);
  header.appendChild(statusLine);
  root.appendChild(header);

  // Body
  const body = document.createElement("div");
  body.className = "space-y-2 p-2.5";

  // Progress bar
  const progWrap = document.createElement("div");
  progWrap.className = "space-y-1";

  const progTop = document.createElement("div");
  progTop.className =
    "flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400";

  const progLabel = document.createElement("span");
  progLabel.textContent = "Mekan İlerlemesi";

  const progValue = document.createElement("span");
  progValue.className = "font-semibold text-slate-800 dark:text-slate-100";
  progValue.textContent = isFutureMonth
    ? "Gelecek Ay • Kilitli"
    : isLocked
      ? "Aşama 1: Bilmece"
      : `${completedTasks}/${totalTasks} görev`;

  progTop.appendChild(progLabel);
  progTop.appendChild(progValue);

  const progTrack = document.createElement("div");
  progTrack.className =
    "h-1.5 w-full overflow-hidden rounded-full bg-sky-100/80 dark:bg-[#11243C]";

  const progFill = document.createElement("div");
  progFill.className = isCompleted
    ? "h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all"
    : isLocked
      ? "h-full rounded-full bg-indigo-400"
      : "h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#4338CA] transition-all";
  progFill.style.width = isFutureMonth
    ? "0%"
    : isLocked
      ? "10%"
      : `${Math.max(progressPct, 20)}%`;

  progTrack.appendChild(progFill);
  progWrap.appendChild(progTop);
  progWrap.appendChild(progTrack);
  body.appendChild(progWrap);

  // Info box
  const infoBox = document.createElement("div");
  if (isFutureMonth) {
    infoBox.className =
      "rounded-2xl border border-indigo-100/90 bg-slate-50/90 p-2 text-xs leading-relaxed text-slate-600 dark:border-indigo-400/25 dark:bg-[#11243C]/90 dark:text-slate-300";

    const infoTitle = document.createElement("p");
    infoTitle.className =
      "mb-0.5 font-semibold text-indigo-700 dark:text-indigo-300";
    infoTitle.textContent = `Gelecek Ay Durağı (${loc.category})`;

    const infoText = document.createElement("p");
    infoText.className = "text-[11px] text-slate-600 dark:text-slate-300";
    infoText.textContent = `Bu nokta Ay ${loc.month} bölümüne aittir. Önce aktif ayı (Ay ${currentActiveMonth}) tamamladığında açılır.`;

    infoBox.appendChild(infoTitle);
    infoBox.appendChild(infoText);
  } else if (isLocked) {
    infoBox.className =
      "rounded-2xl border border-sky-100 bg-sky-50/75 p-2 text-xs leading-relaxed text-slate-700 dark:border-cyan-400/20 dark:bg-[#11243C]/90 dark:text-slate-200";

    const infoTitle = document.createElement("p");
    infoTitle.className =
      "mb-0.5 font-semibold text-sky-800 dark:text-cyan-300";
    infoTitle.textContent = "Gizli Kampüs Durağı";

    const infoText = document.createElement("p");
    infoText.className = "text-[11px] text-slate-600 dark:text-slate-300";
    infoText.textContent = `Bu ${loc.category} noktasının gerçek adını ve saha görevlerini açmak için Ay ${loc.month} bilmecesini çöz!`;

    infoBox.appendChild(infoTitle);
    infoBox.appendChild(infoText);
  } else {
    infoBox.className =
      "rounded-2xl border border-sky-100 bg-sky-50/70 p-2 text-[11px] leading-relaxed text-slate-700 dark:border-cyan-400/20 dark:bg-[#11243C]/90 dark:text-slate-200";

    const infoTitle = document.createElement("p");
    infoTitle.className = "font-semibold text-sky-900 dark:text-cyan-300";
    infoTitle.textContent = "360° Kampüs Notu";

    const infoText = document.createElement("p");
    infoText.className =
      "mt-0.5 line-clamp-2 text-slate-600 dark:text-slate-300";
    infoText.textContent = loc.previewFact;

    infoBox.appendChild(infoTitle);
    infoBox.appendChild(infoText);
  }
  body.appendChild(infoBox);

  // Actions
  const actions = document.createElement("div");
  actions.className = "flex flex-col gap-1.5 pt-0.5";

  if (isFutureMonth) {
    const disabledBtn = document.createElement("button");
    disabledBtn.type = "button";
    disabledBtn.disabled = true;
    disabledBtn.className =
      "inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-400 dark:border-cyan-400/15 dark:bg-[#11243C]/60 dark:text-slate-500";
    disabledBtn.textContent = "Aktif Ay Değil • Kilitli";
    actions.appendChild(disabledBtn);
  } else {
    const goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className =
      "inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#3B429F] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.98]";
    goBtn.textContent = isLocked ? "Bilmeceye & Göreve Git →" : "Göreve Git →";
    goBtn.addEventListener("click", () => {
      onSelectLocation?.(loc.month, loc.id);
    });
    actions.appendChild(goBtn);

    const link = document.createElement("a");
    link.href = loc.ege360Url || "https://www.ege360.ege.edu.tr/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className =
      "inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-sky-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-sky-800 transition-colors hover:border-sky-300 hover:bg-sky-50 dark:border-cyan-400/25 dark:bg-[#11243C] dark:text-cyan-200 dark:hover:border-cyan-400/45 dark:hover:bg-cyan-500/15";
    link.textContent = "Ege 360° Sanal Turda İncele ↗";
    actions.appendChild(link);
  }

  body.appendChild(actions);
  root.appendChild(body);
  return root;
}

type ColorPaintProp =
  | "background-color"
  | "fill-color"
  | "line-color"
  | "text-color"
  | "text-halo-color";

type SavedPaintSnapshot = Partial<Record<ColorPaintProp, unknown>>;

function applyCoastalThemePaint(
  map: maplibregl.Map,
  isDark: boolean,
  originalPaints: Map<string, SavedPaintSnapshot>
) {
  const style = map.getStyle();
  if (!style || !Array.isArray(style.layers)) return;

  const saveOriginal = (layerId: string, prop: ColorPaintProp) => {
    if (!map.getLayer(layerId)) return;
    let entry = originalPaints.get(layerId);
    if (!entry) {
      entry = {};
      originalPaints.set(layerId, entry);
    }
    if (!(prop in entry)) {
      entry[prop] = map.getPaintProperty(layerId, prop);
    }
  };

  const restoreOrSet = <P extends ColorPaintProp>(
    layerId: string,
    prop: P,
    darkValue: string
  ) => {
    saveOriginal(layerId, prop);
    const nextValue = isDark
      ? darkValue
      : (originalPaints.get(layerId)?.[prop] as Parameters<
          typeof map.setPaintProperty<P>
        >[2]);
    map.setPaintProperty(layerId, prop, nextValue);
  };

  for (const layer of style.layers) {
    const id = layer.id;
    const idLower = id.toLowerCase();

    if (id === CAMPUS_CIRCLE_FILL_LAYER_ID) {
      map.setPaintProperty(
        id,
        "fill-color",
        isDark ? "#06B6D4" : "#38BDF8"
      );
      map.setPaintProperty(id, "fill-opacity", isDark ? 0.08 : 0.07);
      continue;
    }

    if (id === CAMPUS_CIRCLE_LINE_LAYER_ID) {
      map.setPaintProperty(
        id,
        "line-color",
        isDark ? "#22D3EE" : "#0EA5E9"
      );
      continue;
    }

    if (layer.type === "background") {
      restoreOrSet(id, "background-color", "#07111F");
      continue;
    }

    if (id === "building-3d") {
      map.setPaintProperty(
        id,
        "fill-extrusion-color",
        isDark
          ? "#163458"
          : [
              "interpolate",
              ["linear"],
              ["zoom"],
              14,
              "#E2F1FF",
              16.5,
              "#BAE6FD",
            ]
      );
      map.setPaintProperty(id, "fill-extrusion-opacity", 0.88);
      continue;
    }

    if (layer.type === "fill") {
      if (idLower.includes("water")) {
        restoreOrSet(id, "fill-color", "#0B2340");
      } else if (idLower.includes("building")) {
        saveOriginal(id, "fill-color");
        map.setPaintProperty(
          id,
          "fill-color",
          isDark ? "#112844" : "#D6ECFF"
        );
      } else if (
        idLower.includes("park") ||
        idLower.includes("grass") ||
        idLower.includes("wood") ||
        idLower.includes("green") ||
        idLower.includes("landcover") ||
        idLower.includes("landuse")
      ) {
        restoreOrSet(id, "fill-color", "#0C2136");
      }
      continue;
    }

    if (layer.type === "line") {
      if (idLower.includes("water")) {
        restoreOrSet(id, "line-color", "#0E345A");
      } else if (
        idLower.includes("road") ||
        idLower.includes("highway") ||
        idLower.includes("street") ||
        idLower.includes("path") ||
        idLower.includes("bridge") ||
        idLower.includes("tunnel")
      ) {
        restoreOrSet(id, "line-color", "#1B3657");
      }
      continue;
    }

    if (layer.type === "symbol") {
      const hasTextField =
        layer.layout &&
        typeof layer.layout === "object" &&
        "text-field" in layer.layout;
      if (hasTextField) {
        restoreOrSet(id, "text-color", "#BAE6FD");
        restoreOrSet(id, "text-halo-color", "#07111F");
      }
    }
  }
}

export default function CampusMap3D({
  locations,
  locationProgressMap,
  currentActiveMonth,
  focusedLocationId,
  userPosition,
  recenterNonce = 0,
  onSelectLocation,
  onFocusLocation,
  onFallbackTo2D,
}: CampusMap3DProps) {
  const { appSettings } = useGame();
  const isDark = appSettings.theme === "dark";
  const reducedMotion = appSettings.reducedMotion;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const isMapLoadedRef = useRef(false);
  const markersRef = useRef<Record<string, maplibregl.Marker>>({});
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const originalPaintsRef = useRef<Map<string, SavedPaintSnapshot>>(new Map());
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [styleReady, setStyleReady] = useState(false);

  const campusGeoJson = useMemo(
    () =>
      createCampusCircleGeoJSON(
        BORNOVA_CAMPUS_CENTER.lng,
        BORNOVA_CAMPUS_CENTER.lat,
        CAMPUS_RADIUS_METERS
      ),
    []
  );

  // Initialize MapLibre GL map once
  useEffect(() => {
    if (!webglSupported || !containerRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.js");

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: LIBERTY_STYLE_URL,
      center: [BORNOVA_CAMPUS_CENTER.lng, BORNOVA_CAMPUS_CENTER.lat],
      zoom: 15.7,
      pitch: 54,
      bearing: -18,
      maxPitch: 72,
      canvasContextAttributes: { antialias: true },
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "top-right"
    );

    mapRef.current = map;
    isMapLoadedRef.current = false;

    const handleLoad = () => {
      if (mapRef.current !== map) return;

      // Tune 3D buildings layer
      if (map.getLayer("building-3d")) {
        map.setLayerZoomRange("building-3d", 14, 24);
        map.setPaintProperty("building-3d", "fill-extrusion-height", [
          "interpolate",
          ["linear"],
          ["zoom"],
          14,
          0,
          14.6,
          ["coalesce", ["get", "render_height"], 12],
        ]);
        map.setPaintProperty("building-3d", "fill-extrusion-opacity", 0.88);
      }

      // Add Bornova Campus coverage circle GeoJSON
      if (!map.getSource(CAMPUS_CIRCLE_SOURCE_ID)) {
        map.addSource(CAMPUS_CIRCLE_SOURCE_ID, {
          type: "geojson",
          data: campusGeoJson,
        });
      }

      const beforeLayerId = map.getLayer("building-3d")
        ? "building-3d"
        : undefined;

      if (!map.getLayer(CAMPUS_CIRCLE_FILL_LAYER_ID)) {
        map.addLayer(
          {
            id: CAMPUS_CIRCLE_FILL_LAYER_ID,
            type: "fill",
            source: CAMPUS_CIRCLE_SOURCE_ID,
            paint: {
              "fill-color": "#38BDF8",
              "fill-opacity": 0.07,
            },
          },
          beforeLayerId
        );
      }

      if (!map.getLayer(CAMPUS_CIRCLE_LINE_LAYER_ID)) {
        map.addLayer(
          {
            id: CAMPUS_CIRCLE_LINE_LAYER_ID,
            type: "line",
            source: CAMPUS_CIRCLE_SOURCE_ID,
            paint: {
              "line-color": "#0EA5E9",
              "line-width": 2,
              "line-dasharray": [4, 4],
            },
          },
          beforeLayerId
        );
      }

      applyCoastalThemePaint(
        map,
        isDarkRef.current,
        originalPaintsRef.current
      );
      isMapLoadedRef.current = true;
      setStyleReady(true);
    };

    map.on("load", handleLoad);

    const markersMap = markersRef.current;
    const originalPaints = originalPaintsRef.current;

    return () => {
      map.off("load", handleLoad);
      isMapLoadedRef.current = false;
      setStyleReady(false);

      for (const id of Object.keys(markersMap)) {
        markersMap[id].getPopup()?.remove();
        markersMap[id].remove();
        delete markersMap[id];
      }

      if (userMarkerRef.current) {
        userMarkerRef.current.getPopup()?.remove();
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }

      originalPaints.clear();
      map.remove();
      mapRef.current = null;
    };
  }, [campusGeoJson, webglSupported]);

  // Dynamically sync Gündüz Sahil / Gece Sahil paint on theme change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady || !isMapLoadedRef.current) return;
    applyCoastalThemePaint(map, isDark, originalPaintsRef.current);
  }, [isDark, styleReady]);

  // Render & sync location markers + safe DOM popups
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const currentMarkers = markersRef.current;
    for (const id of Object.keys(currentMarkers)) {
      currentMarkers[id].getPopup()?.remove();
      currentMarkers[id].remove();
      delete currentMarkers[id];
    }

    for (const loc of locations) {
      const progress = locationProgressMap[loc.id];
      const isFutureMonth = loc.month > currentActiveMonth;
      const state = getPinState(progress, isFutureMonth);
      const isFocused = focusedLocationId === loc.id;

      const el = createLocationMarkerElement(
        loc.name,
        state,
        loc.month,
        isFocused
      );

      const popupNode = buildLocationPopupNode({
        loc,
        progress,
        currentActiveMonth,
        onSelectLocation,
      });

      const popup = new maplibregl.Popup({
        offset: 26,
        maxWidth: "284px",
        closeOnClick: true,
      }).setDOMContent(popupNode);

      el.addEventListener("click", () => {
        onFocusLocation?.(loc.id);
      });

      const marker = new maplibregl.Marker({
        element: el,
        anchor: "bottom",
      })
        .setLngLat([loc.coordinates.lng, loc.coordinates.lat])
        .setPopup(popup)
        .addTo(map);

      currentMarkers[loc.id] = marker;
    }

    return () => {
      for (const id of Object.keys(currentMarkers)) {
        currentMarkers[id].getPopup()?.remove();
        currentMarkers[id].remove();
        delete currentMarkers[id];
      }
    };
  }, [
    locations,
    locationProgressMap,
    currentActiveMonth,
    focusedLocationId,
    onSelectLocation,
    onFocusLocation,
  ]);

  // Render user position marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.getPopup()?.remove();
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (!userPosition) return;

    const el = createUserLocationElement();
    const popup = new maplibregl.Popup({
      offset: 16,
      closeOnClick: true,
    }).setDOMContent(buildUserPopupNode());

    const marker = new maplibregl.Marker({
      element: el,
      anchor: "center",
    })
      .setLngLat([userPosition[1], userPosition[0]])
      .setPopup(popup)
      .addTo(map);

    userMarkerRef.current = marker;

    return () => {
      if (userMarkerRef.current) {
        userMarkerRef.current.getPopup()?.remove();
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
    };
  }, [userPosition]);

  // Fly to user position when updated
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userPosition) return;
    map.flyTo({
      center: [userPosition[1], userPosition[0]],
      zoom: 16.5,
      pitch: 52,
      duration: reducedMotion ? 0 : 750,
    });
  }, [userPosition, reducedMotion]);

  // Fly to focused location & open its popup without top-edge clipping
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedLocationId) return;

    const target = locations.find((loc) => loc.id === focusedLocationId);
    if (!target) return;

    const openTargetPopup = () => {
      for (const [id, marker] of Object.entries(markersRef.current)) {
        const popup = marker.getPopup();
        if (!popup) continue;
        if (id === focusedLocationId) {
          if (!popup.isOpen()) {
            marker.togglePopup();
          }
        } else if (popup.isOpen()) {
          popup.remove();
        }
      }
    };

    const flyOptions: maplibregl.FlyToOptions = {
      center: [target.coordinates.lng, target.coordinates.lat],
      zoom: Math.max(map.getZoom(), 16.4),
      pitch: 56,
      padding: { top: 275, bottom: 40, left: 20, right: 20 },
      duration: reducedMotion ? 0 : 750,
    };

    if (reducedMotion) {
      map.flyTo(flyOptions);
      openTargetPopup();
      return;
    }

    map.once("moveend", openTargetPopup);
    map.flyTo(flyOptions);

    return () => {
      map.off("moveend", openTargetPopup);
    };
  }, [focusedLocationId, locations, reducedMotion]);

  // Recenter camera to full Bornova Campus 3D overview
  useEffect(() => {
    const map = mapRef.current;
    if (!map || recenterNonce <= 0) return;

    for (const marker of Object.values(markersRef.current)) {
      const popup = marker.getPopup();
      if (popup?.isOpen()) popup.remove();
    }

    map.flyTo({
      center: [BORNOVA_CAMPUS_CENTER.lng, BORNOVA_CAMPUS_CENTER.lat],
      zoom: 15.7,
      pitch: 54,
      bearing: -18,
      padding: { top: 20, bottom: 20, left: 20, right: 20 },
      duration: reducedMotion ? 0 : 750,
    });
  }, [recenterNonce, reducedMotion]);

  if (!webglSupported) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-[#F6FBFF] to-indigo-50/80 p-6 text-center dark:from-[#07111F] dark:via-[#0C1B2E] dark:to-[#11243C]">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-[#0EA5E9] dark:bg-cyan-500/15 dark:text-cyan-300">
          <Box className="h-7 w-7" />
        </div>
        <h3 className="font-display text-base font-bold text-slate-800 dark:text-slate-100">
          3D Harita İçin WebGL Desteklenmiyor
        </h3>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Cihazın veya tarayıcın şu an WebGL 3D çizimini desteklemiyor. Tüm 32
          Bornova Kampüsü durağını 2D haritada eksiksiz keşfedebilirsin.
        </p>
        {onFallbackTo2D && (
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={onFallbackTo2D}
            className="mt-4 gap-1.5 rounded-full px-4 text-xs"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>2D Haritaya Geç</span>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Bornova Kampüsü 3D İnteraktif Harita"
    />
  );
}
