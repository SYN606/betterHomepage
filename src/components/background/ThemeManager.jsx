import { createEffect, createSignal, onCleanup, onMount, Show, For } from "solid-js";
import {
  SparklesIcon,
  PlantIcon,
  ImageIcon,
  RefreshIcon,
  UploadIcon,
} from "../common/Icons";
import {
  activeTheme,
  setActiveTheme,
  bgMode,
  setBgMode,
  breathingEnabled,
  setBreathingEnabled,
  watermarkStyle,
  setWatermarkStyle,
  analogClockEnabled,
  setAnalogClockEnabled,
  backgroundUrl,
  setBackgroundUrl,
  fetchRandomWallpaper,
} from "../../features";

// Exactly 2 Handcrafted Themes matching screenshot & stealth specs
const THEMES = [
  {
    id: "emerald",
    name: "Emerald",
    icon: PlantIcon,
    tag: "Cybermind Sage Matrix",
  },
  {
    id: "default",
    name: "Onyx",
    icon: SparklesIcon,
    tag: "Obsidian Deep Glass",
  },
];

export default function ThemeManager() {
  const [isOpen, setIsOpen] = createSignal(false);

  let uploadRef;
  let menuRef;
  let triggerBtnRef;

  // Auto-fetch wallpaper if user opted for wallpaper mode and cache is empty/expired
  createEffect(() => {
    if (bgMode() === "wallpaper") {
      const savedBg = localStorage.getItem("bgImage");
      const savedTime = localStorage.getItem("bgTimestamp");
      const savedProvider = localStorage.getItem("bgProvider") || "picsum";

      if (savedBg) setBackgroundUrl(savedBg);

      const refreshInterval = 30 * 60 * 1000;
      const now = Date.now();

      if (
        savedProvider !== "upload" &&
        (!savedBg || !savedTime || now - Number(savedTime) >= refreshInterval)
      ) {
        fetchRandomWallpaper();
      }
    }
  });

  // Close popover on outside click
  onMount(() => {
    const handleOutsideClick = (e) => {
      if (
        isOpen() &&
        menuRef &&
        !menuRef.contains(e.target) &&
        triggerBtnRef &&
        !triggerBtnRef.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    onCleanup(() => document.removeEventListener("mousedown", handleOutsideClick));
  });

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        // Downscale large images to max 1920x1080 to prevent QuotaExceededError
        const maxW = 1920;
        const maxH = 1080;
        let w = img.width;
        let h = img.height;
        if (w > maxW || h > maxH) {
          const ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL("image/jpeg", 0.85);
          setBackgroundUrl(compressed);
          setBgMode("wallpaper");
          try {
            localStorage.setItem("bgImage", compressed);
            localStorage.setItem("bgProvider", "upload");
            localStorage.setItem("bgMode", "wallpaper");
          } catch {
            // Storage safety
          }
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const getActiveThemeData = () => {
    return THEMES.find((t) => t.id === activeTheme()) || THEMES[0];
  };

  const switchToPattern = () => {
    setBgMode("pattern");
  };

  const switchToWallpaper = () => {
    setBgMode("wallpaper");
    if (!backgroundUrl()) {
      fetchRandomWallpaper();
    }
  };

  return (
    <>
      {/* Background Engine: Live Wallpaper Layer */}
      <Show when={bgMode() === "wallpaper" && backgroundUrl()}>
        <div
          class="fixed inset-0 -z-10 bg-cover bg-center brightness-[0.55] blur-[2px] transition-all duration-700"
          style={{ "background-image": `url(${backgroundUrl()})` }}
        />
        <div class="fixed inset-0 -z-10 bg-black/40 backdrop-blur-[2px]" />
      </Show>

      {/* Floating Theme & Background Engine Switcher */}
      <div class="fixed bottom-6 left-6 z-40 flex flex-col items-start gap-2">
        <Show when={isOpen()}>
          <div
            ref={menuRef}
            style={{
              "background-color": "rgba(8, 12, 16, 0.90)",
              "border-color": "var(--glass-border)",
              "backdrop-filter": "var(--glass-blur)",
              "box-shadow": "var(--shadow-glass)",
            }}
            class="flex w-72 flex-col gap-2 rounded-3xl border-[0.5px] p-3 text-text-primary backdrop-blur-2xl transition-all select-none animate-in fade-in duration-200"
          >
            {/* Section 1: Themes (2 Handcrafted Themes) */}
            <div class="flex items-center justify-between px-2 pt-1">
              <span class="text-[10px] font-bold tracking-wider text-text-muted uppercase">
                Theme Style
              </span>
              <span class="text-[9px] font-mono text-primary/80">2 Handcrafted</span>
            </div>

            <div class="grid grid-cols-2 gap-1.5">
              <For each={THEMES}>
                {(theme) => {
                  const Icon = theme.icon;
                  const isSelected = () => activeTheme() === theme.id;
                  return (
                    <button
                      onClick={() => setActiveTheme(theme.id)}
                      class={`flex flex-col items-start gap-1 rounded-2xl p-2.5 text-xs font-semibold transition-all cursor-pointer ${
                        isSelected()
                          ? "bg-white/15 text-text-primary border border-primary/40 shadow-sm"
                          : "bg-white/5 text-text-secondary hover:bg-white/10 hover:text-text-primary border border-transparent"
                      }`}
                    >
                      <div class="flex items-center gap-1.5">
                        <Icon class="h-3.5 w-3.5 text-primary" />
                        <span>{theme.name}</span>
                      </div>
                      <span class="text-[9px] text-text-muted font-normal leading-tight">
                        {theme.id === "emerald" ? "Cybermind Sage" : "Obsidian Stealth"}
                      </span>
                    </button>
                  );
                }}
              </For>
            </div>

            {/* Section 2: Background Engine */}
            <div class="mt-1 border-t border-white/10 pt-2 px-2 flex items-center justify-between">
              <span class="text-[10px] font-bold tracking-wider text-text-muted uppercase">
                Background Engine
              </span>
              <span class="text-[9px] font-mono text-text-muted capitalize">
                {bgMode()}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-1 p-0.5 rounded-2xl bg-white/5 border border-white/5">
              <button
                onClick={switchToPattern}
                class={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  bgMode() === "pattern"
                    ? "bg-white/20 text-text-primary shadow-sm"
                    : "text-text-muted hover:text-text-primary"
                }`}
              >
                <span>Grid Matrix</span>
              </button>

              <button
                onClick={switchToWallpaper}
                class={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  bgMode() === "wallpaper"
                    ? "bg-white/20 text-text-primary shadow-sm"
                    : "text-text-muted hover:text-text-primary"
                }`}
              >
                <ImageIcon class="h-3.5 w-3.5" />
                <span>Wallpaper</span>
              </button>
            </div>

            {/* Controls for Grid Pattern Mode */}
            <Show when={bgMode() === "pattern"}>
              <div class="flex flex-col gap-2 rounded-2xl bg-white/3 p-2 border border-white/5">
                {/* Breathing Animation Toggle */}
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-1.5">
                    <div
                      class={`h-2 w-2 rounded-full transition-all ${
                        breathingEnabled() ? "bg-primary animate-pulse" : "bg-text-muted"
                      }`}
                    />
                    <span class="text-[11px] font-medium text-text-secondary">
                      Breathing Cycle (8s)
                    </span>
                  </div>
                  <button
                    onClick={() => setBreathingEnabled(!breathingEnabled())}
                    class={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-all cursor-pointer ${
                      breathingEnabled()
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "bg-white/5 text-text-muted hover:text-text-primary"
                    }`}
                  >
                    {breathingEnabled() ? "Active" : "Paused"}
                  </button>
                </div>

                {/* Typography Watermark Option */}
                <div class="flex flex-col gap-1">
                  <span class="text-[10px] text-text-muted font-medium">Typography Watermark</span>
                  <div class="grid grid-cols-3 gap-1">
                    <button
                      onClick={() => setWatermarkStyle("full")}
                      class={`rounded-lg py-1 text-[10px] transition-all cursor-pointer ${
                        watermarkStyle() === "full"
                          ? "bg-primary/20 text-primary border border-primary/40 font-semibold shadow-sm"
                          : "text-text-muted hover:text-text-primary bg-white/5 border border-transparent font-medium"
                      }`}
                      title="Full Katakana + English typography"
                    >
                      Full
                    </button>
                    <button
                      onClick={() => setWatermarkStyle("minimal")}
                      class={`rounded-lg py-1 text-[10px] transition-all cursor-pointer ${
                        watermarkStyle() === "minimal"
                          ? "bg-primary/20 text-primary border border-primary/40 font-semibold shadow-sm"
                          : "text-text-muted hover:text-text-primary bg-white/5 border border-transparent font-medium"
                      }`}
                      title="Clean cyberpunk signature only"
                    >
                      Minimal
                    </button>
                    <button
                      onClick={() => setWatermarkStyle("none")}
                      class={`rounded-lg py-1 text-[10px] transition-all cursor-pointer ${
                        watermarkStyle() === "none"
                          ? "bg-primary/20 text-primary border border-primary/40 font-semibold shadow-sm"
                          : "text-text-muted hover:text-text-primary bg-white/5 border border-transparent font-medium"
                      }`}
                      title="Grid only, no typography"
                    >
                      Hidden
                    </button>
                  </div>
                </div>

                {/* Analog Watch Dial Toggle */}
                <div class="flex items-center justify-between border-t border-white/5 pt-1.5">
                  <div class="flex items-center gap-1.5">
                    <div
                      class={`h-2 w-2 rounded-full transition-all ${
                        analogClockEnabled() ? "bg-primary" : "bg-text-muted"
                      }`}
                    />
                    <span class="text-[11px] font-medium text-text-secondary">
                      Analog Watch Dial
                    </span>
                  </div>
                  <button
                    onClick={() => setAnalogClockEnabled(!analogClockEnabled())}
                    class={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-all cursor-pointer ${
                      analogClockEnabled()
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "bg-white/5 text-text-muted hover:text-text-primary"
                    }`}
                  >
                    {analogClockEnabled() ? "Visible" : "Hidden"}
                  </button>
                </div>
              </div>
            </Show>

            {/* Controls for Wallpaper Mode */}
            <Show when={bgMode() === "wallpaper"}>
              <div class="flex flex-col gap-1 rounded-2xl bg-white/3 p-1.5 border border-white/5">
                <button
                  onClick={fetchRandomWallpaper}
                  class="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-white/10 hover:text-text-primary transition-all cursor-pointer"
                >
                  <RefreshIcon class="h-3.5 w-3.5 text-primary" />
                  <span>Random Wallpaper</span>
                </button>

                <button
                  onClick={() => uploadRef?.click()}
                  class="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-text-secondary hover:bg-white/10 hover:text-text-primary transition-all cursor-pointer"
                >
                  <UploadIcon class="h-3.5 w-3.5 text-primary" />
                  <span>Upload Image</span>
                </button>

                <input
                  ref={uploadRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  class="hidden"
                />
              </div>
            </Show>
          </div>
        </Show>

        {/* Floating Trigger Pill matching screenshot */}
        <button
          ref={triggerBtnRef}
          onClick={() => setIsOpen((prev) => !prev)}
          style={{
            "background-color": "rgba(255, 255, 255, 0.04)",
            "border-color": "var(--glass-border)",
            "backdrop-filter": "var(--glass-blur)",
          }}
          class="group flex items-center gap-2 rounded-full border-[0.5px] px-3.5 py-1.5 text-xs font-semibold text-text-primary backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-white/30 hover:bg-white/10 active:scale-95 cursor-pointer"
        >
          {(() => {
            const current = getActiveThemeData();
            const Icon = current.icon;
            return (
              <Icon class="h-3.5 w-3.5 text-primary transition-transform duration-300 group-hover:rotate-12" />
            );
          })()}
          <span class="capitalize">{getActiveThemeData().name}</span>
          <Show when={bgMode() === "pattern" && breathingEnabled()}>
            <span class="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" title="Breathing animation active" />
          </Show>
          <Show when={bgMode() === "wallpaper"}>
            <span class="h-1.5 w-1.5 rounded-full bg-primary" title="Live Wallpaper mode" />
          </Show>
        </button>
      </div>
    </>
  );
}
