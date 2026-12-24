import { createSignal, createEffect } from "solid-js";

const getInitialTheme = () => {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem("activeMode") || "emerald";
  }
  return "emerald";
};

const getInitialBgMode = () => {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem("bgMode") || "pattern";
  }
  return "pattern";
};

const getInitialBreathing = () => {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem("breathingEnabled") !== "false";
  }
  return true;
};

const getInitialWatermarkStyle = () => {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem("watermarkStyle") || "full";
  }
  return "full";
};

const getInitialAnalogClock = () => {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem("analogClockEnabled") !== "false";
  }
  return true;
};

export const [activeTheme, setActiveTheme] = createSignal(getInitialTheme());
export const [bgMode, setBgMode] = createSignal(getInitialBgMode());
export const [breathingEnabled, setBreathingEnabled] = createSignal(getInitialBreathing());
export const [watermarkStyle, setWatermarkStyle] = createSignal(getInitialWatermarkStyle());
export const [analogClockEnabled, setAnalogClockEnabled] = createSignal(getInitialAnalogClock());

export const [backgroundUrl, setBackgroundUrl] = createSignal(
  typeof localStorage !== "undefined" ? localStorage.getItem("bgImage") || "" : ""
);

// Synchronize theme and background engine with DOM and localStorage
if (typeof window !== "undefined") {
  createEffect(() => {
    const current = activeTheme();
    try {
      if (current === "default") {
        document.documentElement.removeAttribute("data-theme");
      } else {
        document.documentElement.setAttribute("data-theme", current);
      }
      localStorage.setItem("activeMode", current);
    } catch {
      // Storage access safety
    }
  });

  createEffect(() => {
    const mode = bgMode();
    try {
      if (mode === "wallpaper") {
        document.documentElement.setAttribute("data-bg-mode", "wallpaper");
      } else {
        document.documentElement.removeAttribute("data-bg-mode");
      }
      localStorage.setItem("bgMode", mode);
    } catch {
      // Storage access safety
    }
  });

  createEffect(() => {
    const breathing = breathingEnabled();
    try {
      localStorage.setItem("breathingEnabled", breathing.toString());
    } catch {
      // Storage access safety
    }
  });

  createEffect(() => {
    const style = watermarkStyle();
    try {
      localStorage.setItem("watermarkStyle", style);
    } catch {
      // Storage access safety
    }
  });

  createEffect(() => {
    const clock = analogClockEnabled();
    try {
      localStorage.setItem("analogClockEnabled", clock.toString());
    } catch {
      // Storage access safety
    }
  });
}

export const fetchRandomWallpaper = async () => {
  try {
    const response = await fetch(
      `https://picsum.photos/1920/1080?random=${Date.now()}`
    );
    setBackgroundUrl(response.url);
    setBgMode("wallpaper");
    try {
      localStorage.setItem("bgImage", response.url);
      localStorage.setItem("bgProvider", "picsum");
      localStorage.setItem("bgTimestamp", Date.now().toString());
      localStorage.setItem("bgMode", "wallpaper");
    } catch {
      // Quota safety
    }
  } catch (err) {
    console.error("Failed to load wallpaper:", err);
  }
};
