import { Show } from "solid-js";
import { bgMode, breathingEnabled, watermarkStyle } from "../../features";

export default function CybermindWatermark() {
  const isVisible = () => bgMode() !== "wallpaper" && watermarkStyle() !== "none";
  const isFull = () => watermarkStyle() === "full";
  const isMinimal = () => watermarkStyle() === "minimal";
  const animClass = () => (breathingEnabled() ? "animate-watermark-breath" : "watermark-static");
  const glowClass = () => (breathingEnabled() ? "animate-backlight-pulse" : "opacity-30");

  return (
    <Show when={isVisible()}>
      <div
        style={{ contain: "strict", transform: "translateZ(0)" }}
        class="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        {/* Ambient Radial Backlight Glow */}
        <div
          style={{
            background:
              "radial-gradient(ellipse at center, var(--color-primary-glow) 0%, transparent 68%)",
          }}
          class={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[550px] w-[750px] max-w-full rounded-full blur-3xl transition-opacity duration-700 ${glowClass()}`}
        />

        {/* --- FULL MODE: Massive Dual-Band Katakana Layout --- */}
        <Show when={isFull()}>
          {/* Top Katakana Row: サイバーマ */}
          <div
            style={{
              color: "var(--color-primary)",
              "font-family": "var(--font-display)",
            }}
            class={`absolute -top-4 left-1/2 -translate-x-1/2 w-full text-center text-[12vw] sm:text-[13vw] lg:text-[14vw] font-black tracking-[0.18em] leading-none whitespace-nowrap transition-all duration-700 ${animClass()}`}
          >
            サイバーマ
          </div>

          {/* Bottom Katakana Row: インド */}
          <div
            style={{
              color: "var(--color-primary)",
              "font-family": "var(--font-display)",
            }}
            class={`absolute bottom-6 md:bottom-8 left-4 md:left-12 text-left text-[12vw] sm:text-[13vw] lg:text-[14vw] font-black tracking-[0.18em] leading-none whitespace-nowrap transition-all duration-700 ${animClass()}`}
          >
            インド
          </div>

          {/* Bottom Center English Monospace Branding */}
          <div
            style={{
              color: "var(--color-primary)",
              "font-family": "var(--font-mono)",
              "letter-spacing": "0.75em",
            }}
            class={`absolute bottom-5 left-1/2 -translate-x-1/2 text-center text-[11px] md:text-xs font-semibold uppercase transition-all duration-700 ${
              breathingEnabled() ? "animate-watermark-breath" : "opacity-35"
            }`}
          >
            cybermind
          </div>
        </Show>

        {/* --- MINIMAL MODE: Crisp, Visible Cyberpunk Signature (No giant Katakana) --- */}
        <Show when={isMinimal()}>
          <div
            style={{
              color: "var(--color-primary)",
            }}
            class="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 transition-all duration-700"
          >
            <div
              style={{
                "font-family": "var(--font-mono)",
                "letter-spacing": "0.65em",
              }}
              class="text-xs md:text-sm font-bold uppercase tracking-[0.65em] text-primary/80 drop-shadow-sm"
            >
              CYBERMIND
            </div>
            <div
              style={{
                "font-family": "var(--font-display)",
                "letter-spacing": "0.4em",
              }}
              class="text-[10px] md:text-xs text-primary/45 tracking-[0.4em]"
            >
              サイバーマインド
            </div>
          </div>
        </Show>
      </div>
    </Show>
  );
}
