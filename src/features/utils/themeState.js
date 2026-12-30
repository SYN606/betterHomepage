import { createEffect, createRoot, createSignal } from "solid-js";
import { readStorage, writeStorage, removeStorage } from "./storage";
import { loadWallpaperData, clearWallpaperData } from "./wallpaperStore";

const normalizeTheme = (value) => {
  return value === "cyberpunk" ? "cyberpunk" : "blossom";
};

export const [activeTheme, setActiveTheme] = createSignal(
  normalizeTheme(readStorage("activeMode", "blossom"))
);
export const [heroName, setHeroNameSignal] = createSignal(
  readStorage("heroName", "")
);
export const setHeroName = (value) => {
  const trimmed = String(value ?? "").trim();
  setHeroNameSignal(trimmed);
  writeStorage("heroName", trimmed);
};
export const [clockHourFormat, setClockHourFormatSignal] = createSignal(
  readStorage("clockHourFormat", "12h") === "24h" ? "24h" : "12h"
);
export const setClockHourFormat = (value) => {
  const next = value === "24h" ? "24h" : "12h";
  setClockHourFormatSignal(next);
  writeStorage("clockHourFormat", next);
};
export const [showSeconds, setShowSecondsSignal] = createSignal(
  readStorage("showSeconds", "true") !== "false"
);
export const setShowSeconds = (value) => {
  const next = Boolean(value);
  setShowSecondsSignal(next);
  writeStorage("showSeconds", next.toString());
};
export const [bgMode, setBgMode] = createSignal(
  readStorage("bgMode", "pattern")
);
export const [breathingEnabled, setBreathingEnabled] = createSignal(
  readStorage("breathingEnabled") !== "false"
);
export const [watermarkStyle, setWatermarkStyle] = createSignal(
  readStorage("watermarkStyle", "minimal")
);
export const [watermarkText, setWatermarkTextSignal] = createSignal(
  readStorage("watermarkText", "桜 • sakura") || "桜 • sakura"
);
export const setWatermarkText = (value) => {
  const cleaned = String(value ?? "").trim();
  const next = cleaned || "桜 • sakura";
  setWatermarkTextSignal(next);
  writeStorage("watermarkText", next);
};
export const [selectedTimezone, setSelectedTimezoneSignal] = createSignal(
  readStorage("selectedTimezone", "")
);
export const setSelectedTimezone = (value) => {
  const next = String(value ?? "").trim();
  setSelectedTimezoneSignal(next);
  writeStorage("selectedTimezone", next);
};
export const [analogClockEnabled, setAnalogClockEnabled] = createSignal(
  readStorage("analogClockEnabled", "false") === "true"
);

export const [backgroundUrl, setBackgroundUrl] = createSignal(
  readStorage("bgImage", "")
);
export const [wallpaperError, setWallpaperError] = createSignal("");
export const [wallpaperLoading, setWallpaperLoading] = createSignal(false);

let activeWallpaperFetch = null;

export const hydrateUploadedWallpaper = async () => {
  const provider = readStorage("bgProvider", "picsum");
  if (provider !== "upload") return;

  try {
    const dataUrl = await loadWallpaperData();
    if (dataUrl) {
      setBackgroundUrl(dataUrl);
      return;
    }
  } catch {
    // Fallback to legacy localStorage entry if present
  }
  const legacy = readStorage("bgImage", "");
  if (legacy) setBackgroundUrl(legacy);
};

if (typeof window !== "undefined") {
  createRoot(() => {
    createEffect(() => {
      const current = normalizeTheme(activeTheme());
      if (current === "blossom") {
        document.documentElement.removeAttribute("data-theme");
      } else {
        document.documentElement.setAttribute("data-theme", current);
      }
      writeStorage("activeMode", current);
    });

    createEffect(() => {
      const mode = bgMode();
      if (mode === "wallpaper") {
        document.documentElement.setAttribute("data-bg-mode", "wallpaper");
      } else {
        document.documentElement.removeAttribute("data-bg-mode");
      }
      writeStorage("bgMode", mode);
    });

    createEffect(() => {
      writeStorage("breathingEnabled", breathingEnabled().toString());
    });

    createEffect(() => {
      writeStorage("watermarkStyle", watermarkStyle());
    });

    createEffect(() => {
      writeStorage("analogClockEnabled", analogClockEnabled().toString());
    });
  });
}

export const fetchRandomWallpaper = async () => {
  if (activeWallpaperFetch) return activeWallpaperFetch;

  setWallpaperLoading(true);
  setWallpaperError("");

  activeWallpaperFetch = (async () => {
    try {
      const response = await fetch(
        `https://picsum.photos/1920/1080?random=${Date.now()}`
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      setBackgroundUrl(response.url);
      setBgMode("wallpaper");
      writeStorage("bgImage", response.url);
      writeStorage("bgProvider", "picsum");
      writeStorage("bgTimestamp", Date.now().toString());
      clearWallpaperData();
      return true;
    } catch {
      setWallpaperError("Could not load wallpaper. Check your connection or upload an image.");
      removeStorage("bgTimestamp");
      return false;
    } finally {
      setWallpaperLoading(false);
      activeWallpaperFetch = null;
    }
  })();

  return activeWallpaperFetch;
};
