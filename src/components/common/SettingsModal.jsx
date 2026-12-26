import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import {
  HomeIcon,
  ImageIcon,
  RefreshIcon,
  SettingsIcon,
  UploadIcon,
  XIcon,
} from "./Icons";
import SelectMenu from "./SelectMenu";
import {
  activeTheme,
  setActiveTheme,
  analogClockEnabled,
  setAnalogClockEnabled,
  bgMode,
  setBgMode,
  breathingEnabled,
  setBreathingEnabled,
  clockHourFormat,
  setClockHourFormat,
  fetchRandomWallpaper,
  heroName,
  setHeroName,
  removeStorage,
  saveWallpaperData,
  selectedTimezone,
  setSelectedTimezone,
  setBackgroundUrl,
  setWallpaperError,
  showSeconds,
  setShowSeconds,
  usePresence,
  useSearchEngine,
  wallpaperError,
  wallpaperLoading,
  watermarkStyle,
  setWatermarkStyle,
  watermarkText,
  setWatermarkText,
  writeStorage,
} from "../../features";

const FALLBACK_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Sydney",
];

const TIMEZONES =
  typeof Intl !== "undefined" && typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("timeZone")
    : FALLBACK_TIMEZONES;

const TIMEZONE_OPTIONS = [
  { value: "", label: "System Default (Local)" },
  ...TIMEZONES.map((tz) => ({ value: tz, label: tz.replace(/_/g, " ") })),
];

const FINISHES = [
  {
    id: "blossom",
    name: "Midnight",
    tag: "Sakura Plum",
    swatch: "linear-gradient(135deg, #241A28 0%, #F4B6C8 100%)",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    tag: "Yellow • Blue • Red",
    swatch: "linear-gradient(135deg, #FFE600 0%, #00F0FF 52%, #FF2A5F 100%)",
  },
];

export default function SettingsMenu(props) {
  const [open, setOpen] = createSignal(false);
  const { mounted, closing } = usePresence(open, 140);
  const [draftName, setDraftName] = createSignal(heroName());
  const [draftWatermark, setDraftWatermark] = createSignal(watermarkText());
  const { engineKey, setEngineKey, allEngines } = useSearchEngine();

  let uploadRef;
  let triggerRef;

  const openPanel = () => {
    setDraftName(heroName());
    setDraftWatermark(watermarkText());
    setOpen(true);
  };

  const closePanel = () => {
    setOpen(false);
    triggerRef?.focus();
  };

  onMount(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && open()) {
        closePanel();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => document.removeEventListener("keydown", handleKeyDown));
  });

  const handleUpload = (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setWallpaperError("Please select a valid image file.");
      return;
    }

    setWallpaperError("");

    const reader = new FileReader();
    reader.onerror = () => {
      setWallpaperError("Failed to read the selected image file.");
    };
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => {
        setWallpaperError("Could not decode the selected image.");
      };
      img.onload = async () => {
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
        if (!ctx) {
          setWallpaperError("Canvas rendering is unavailable.");
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL("image/jpeg", 0.85);

        try {
          await saveWallpaperData(compressed);
          removeStorage("bgImage");
        } catch {
          const stored = writeStorage("bgImage", compressed);
          if (!stored) {
            setWallpaperError("Image is too large to save locally. Try a smaller image.");
            return;
          }
        }

        setBackgroundUrl(compressed);
        writeStorage("bgProvider", "upload");
        setBgMode("wallpaper");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      {/* Top-Left Minimal Settings Icon */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open() ? closePanel() : openPanel())}
        title="Settings"
        aria-label="Open settings"
        aria-expanded={open()}
        aria-haspopup="dialog"
        class={`glass-pill flex h-9 w-9 items-center justify-center rounded-full border text-text-secondary transition-all duration-200 hover:scale-105 hover:text-text-primary cursor-pointer ${
          open() ? "bg-primary-soft/80 text-text-primary" : ""
        }`}
      >
        <SettingsIcon
          class={`h-4 w-4 transition-transform duration-300 ${
            open() ? "rotate-90" : ""
          }`}
        />
      </button>

      {/* Minimalist Frosted White Settings Panel (no nested borders) */}
      <Show when={mounted()}>
        <div
          class={`fixed inset-0 z-50 flex items-start justify-start bg-black/58 p-4 pt-18 pl-6 max-sm:justify-center max-sm:pl-4 ${
            closing() ? "animate-backdrop-out" : "animate-backdrop-in"
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePanel();
          }}
        >
          <div
            style={{ "overscroll-behavior": "contain" }}
            class={`glass-modal no-scrollbar flex max-h-[82vh] w-full max-w-xs flex-col gap-5 overflow-y-auto rounded-3xl border p-5 text-left text-text-primary ${
              closing() ? "animate-fade-out" : "animate-fade-in"
            }`}
          >
            {/* Header */}
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <SettingsIcon class="h-4.5 w-4.5" style={{ color: "var(--color-rose-gold)" }} />
                <h2
                  id="settings-modal-title"
                  class="text-base font-semibold tracking-tight text-text-primary"
                >
                  Settings
                </h2>
              </div>

              <button
                type="button"
                onClick={closePanel}
                aria-label="Close settings"
                class="rounded-full p-1 text-text-muted transition-colors hover:bg-primary-soft/70 hover:text-text-primary cursor-pointer"
              >
                <XIcon class="h-4 w-4" />
              </button>
            </div>

            {/* Clock Settings */}
            <div class="space-y-3">
              <span class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase">
                Clock
              </span>

              <div class="panel-track grid grid-cols-2 gap-1 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setClockHourFormat("12h")}
                  aria-pressed={clockHourFormat() === "12h"}
                  class={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    clockHourFormat() === "12h"
                      ? "bg-primary-soft text-text-primary"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  12-Hour
                </button>
                <button
                  type="button"
                  onClick={() => setClockHourFormat("24h")}
                  aria-pressed={clockHourFormat() === "24h"}
                  class={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    clockHourFormat() === "24h"
                      ? "bg-primary-soft text-text-primary"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  24-Hour
                </button>
              </div>

              <div class="flex items-center justify-between">
                <span class="text-sm text-text-secondary">Show Seconds</span>
                <button
                  type="button"
                  onClick={() => setShowSeconds(!showSeconds())}
                  aria-pressed={showSeconds()}
                  class={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    showSeconds()
                      ? "panel-item-active text-text-primary"
                      : "panel-item text-text-muted hover:text-text-primary"
                  }`}
                >
                  {showSeconds() ? "On" : "Off"}
                </button>
              </div>

              <div class="space-y-1.5">
                <label
                  for="settings-timezone"
                  class="block text-xs font-medium text-text-muted"
                >
                  Timezone
                </label>
                <SelectMenu
                  id="settings-timezone"
                  value={selectedTimezone()}
                  onChange={(val) => setSelectedTimezone(val)}
                  options={TIMEZONE_OPTIONS}
                  searchable
                  searchPlaceholder="Search city or region…"
                />
              </div>
            </div>

            {/* Profile & Search */}
            <div class="space-y-3 border-t border-white/[0.07] pt-4">
              <div class="space-y-1.5">
                <label
                  for="settings-display-name"
                  class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase"
                >
                  Display Name
                </label>
                <input
                  id="settings-display-name"
                  type="text"
                  value={draftName()}
                  placeholder="Optional greeting name"
                  onInput={(e) => setDraftName(e.currentTarget.value)}
                  onBlur={() => setHeroName(draftName())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setHeroName(draftName());
                      e.currentTarget.blur();
                    }
                  }}
                  class="panel-input w-full rounded-xl px-3.5 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted/75 transition-colors"
                />
              </div>

              <div class="space-y-1.5">
                <label
                  for="settings-search-engine"
                  class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase"
                >
                  Default Search Engine
                </label>
                <SelectMenu
                  id="settings-search-engine"
                  value={engineKey()}
                  onChange={(val) => setEngineKey(val)}
                  options={allEngines().map((item) => ({
                    value: item.key,
                    label: `${item.name} (${item.bang})`,
                  }))}
                />
              </div>
            </div>

            {/* Sakura Finish */}
            <div class="space-y-2 border-t border-white/[0.07] pt-4">
              <span class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase">
                Theme
              </span>
              <div class="grid grid-cols-2 gap-2">
                <For each={FINISHES}>
                  {(theme) => {
                    const isSelected = () => activeTheme() === theme.id;
                    return (
                      <button
                        type="button"
                        onClick={() => setActiveTheme(theme.id)}
                        aria-pressed={isSelected()}
                        class={`flex flex-col items-start gap-0.5 rounded-xl p-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                          isSelected()
                            ? "panel-item-active text-text-primary"
                            : "panel-item text-text-secondary hover:text-text-primary"
                        }`}
                      >
                        <div class="flex items-center gap-2">
                          <span
                            class="h-3 w-3 rounded-full border border-white/20"
                            style={{ background: theme.swatch }}
                          />
                          <span>{theme.name}</span>
                        </div>
                        <span class="text-xs font-normal text-text-muted">
                          {theme.tag}
                        </span>
                      </button>
                    );
                  }}
                </For>
              </div>
            </div>

            {/* Background & Sakura Artwork */}
            <div class="space-y-3 border-t border-white/[0.07] pt-4">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
                  Background
                </span>
                <span class="text-xs font-mono text-text-muted capitalize">
                  {bgMode() === "pattern"
                    ? activeTheme() === "cyberpunk"
                      ? "Cyber HUD"
                      : "Sakura"
                    : "Wallpaper"}
                </span>
              </div>

              <div class="panel-track grid grid-cols-2 gap-1 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => {
                    setWallpaperError("");
                    setBgMode("pattern");
                  }}
                  aria-pressed={bgMode() === "pattern"}
                  class={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    bgMode() === "pattern"
                      ? "bg-primary-soft text-text-primary"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  {activeTheme() === "cyberpunk" ? "Cyber Art" : "Sakura Art"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setWallpaperError("");
                    setBgMode("wallpaper");
                  }}
                  aria-pressed={bgMode() === "wallpaper"}
                  class={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    bgMode() === "wallpaper"
                      ? "bg-primary-soft text-text-primary"
                      : "text-text-muted hover:text-text-primary"
                  }`}
                >
                  <ImageIcon class="h-3.5 w-3.5" />
                  <span>Wallpaper</span>
                </button>
              </div>

              <Show when={bgMode() === "pattern"}>
                <div class="space-y-3 pt-1">
                  <div class="flex items-center justify-between">
                    <span class="text-sm text-text-secondary">
                      Floating Petals &amp; Sway
                    </span>
                    <button
                      type="button"
                      onClick={() => setBreathingEnabled(!breathingEnabled())}
                      aria-pressed={breathingEnabled()}
                      class={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        breathingEnabled()
                          ? "panel-item-active text-text-primary"
                          : "panel-item text-text-muted hover:text-text-primary"
                      }`}
                    >
                      {breathingEnabled() ? "On" : "Off"}
                    </button>
                  </div>

                  <div class="flex items-center justify-between">
                    <span class="text-sm text-text-secondary">
                      Analog Watch Dial
                    </span>
                    <button
                      type="button"
                      onClick={() => setAnalogClockEnabled(!analogClockEnabled())}
                      aria-pressed={analogClockEnabled()}
                      class={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        analogClockEnabled()
                          ? "panel-item-active text-text-primary"
                          : "panel-item text-text-muted hover:text-text-primary"
                      }`}
                    >
                      {analogClockEnabled() ? "On" : "Off"}
                    </button>
                  </div>

                  <div class="space-y-1.5">
                    <span class="text-xs font-medium text-text-muted">
                      Watermark
                    </span>
                    <div class="panel-track grid grid-cols-3 gap-1 rounded-xl p-1">
                      <For
                        each={[
                          { id: "full", label: "Full" },
                          { id: "minimal", label: "Minimal" },
                          { id: "none", label: "Hidden" },
                        ]}
                      >
                        {(opt) => (
                          <button
                            type="button"
                            onClick={() => setWatermarkStyle(opt.id)}
                            aria-pressed={watermarkStyle() === opt.id}
                            class={`rounded-lg py-1 text-xs transition-colors cursor-pointer ${
                              watermarkStyle() === opt.id
                                ? "bg-primary-soft font-semibold text-text-primary"
                                : "font-medium text-text-muted hover:text-text-primary"
                            }`}
                          >
                            {opt.label}
                          </button>
                        )}
                      </For>
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label
                      for="settings-watermark-text"
                      class="block text-xs font-medium text-text-muted"
                    >
                      Watermark Text
                    </label>
                    <input
                      id="settings-watermark-text"
                      type="text"
                      maxLength={24}
                      value={draftWatermark()}
                      placeholder="桜 • sakura"
                      onInput={(e) => {
                        const val = e.currentTarget.value;
                        setDraftWatermark(val);
                        setWatermarkText(val);
                      }}
                      onBlur={() => setDraftWatermark(watermarkText())}
                      class="panel-input w-full rounded-xl px-3.5 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted/75 transition-colors"
                    />
                  </div>
                </div>
              </Show>

              <Show when={bgMode() === "wallpaper"}>
                <div class="flex flex-col gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={wallpaperLoading()}
                    onClick={fetchRandomWallpaper}
                    class="panel-item flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshIcon
                      class={`h-4 w-4 ${wallpaperLoading() ? "animate-spin" : ""}`}
                      style={{ color: "var(--color-rose-gold)" }}
                    />
                    <span>{wallpaperLoading() ? "Loading…" : "Random Wallpaper"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => uploadRef?.click()}
                    class="panel-item flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
                  >
                    <UploadIcon class="h-4 w-4" style={{ color: "var(--color-rose-gold)" }} />
                    <span>Upload Image</span>
                  </button>

                  <input
                    ref={uploadRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    class="hidden"
                  />

                  <Show when={wallpaperError()}>
                    <p class="pt-1 text-xs leading-snug text-danger" role="alert">
                      {wallpaperError()}
                    </p>
                  </Show>
                </div>
              </Show>
            </div>

            {/* Browser Setup Guide */}
            <div class="border-t border-white/[0.07] pt-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  props.onOpenSetup?.();
                }}
                class="panel-item flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
              >
                <HomeIcon class="h-4 w-4" style={{ color: "var(--color-rose-gold)" }} />
                <span>Homepage Setup Guide</span>
              </button>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}
