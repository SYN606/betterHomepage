import { Show } from "solid-js";
import { bgMode, breathingEnabled, watermarkStyle, watermarkText } from "../../features";

export default function CybermindWatermark() {
  const isVisible = () => bgMode() !== "wallpaper" && watermarkStyle() !== "none";
  const isFull = () => watermarkStyle() === "full";
  const isMinimal = () => watermarkStyle() === "minimal";
  const label = () => (watermarkText() || "桜 • sakura").trim();
  const animClass = () => (breathingEnabled() ? "animate-watermark-breath" : "watermark-static");

  return (
    <Show when={isVisible()}>
      <div
        aria-hidden="true"
        style={{ contain: "strict", transform: "translateZ(0)" }}
        class="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <Show when={isFull()}>
          <div
            style={{
              color: "var(--color-primary)",
              "font-family": "var(--font-display)",
              "font-size": "clamp(2.5rem, 8.5vw, 8.5rem)",
            }}
            class={`absolute bottom-12 left-1/2 -translate-x-1/2 w-full px-6 text-center font-semibold uppercase tracking-[0.22em] leading-none whitespace-nowrap overflow-hidden text-ellipsis opacity-[0.05] ${animClass()}`}
          >
            {label()}
          </div>
        </Show>

        <Show when={isMinimal()}>
          <div class="absolute bottom-6 left-1/2 -translate-x-1/2 max-w-[90vw] flex flex-col items-center gap-1">
            <div
              style={{
                color: "#C6BCC2",
                "font-family": "var(--font-mono)",
                "letter-spacing": "0.42em",
              }}
              class="max-w-full truncate text-[11px] font-medium uppercase opacity-55"
            >
              {label()}
            </div>
          </div>
        </Show>
      </div>
    </Show>
  );
}
