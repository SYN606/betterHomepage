import { createSignal, onCleanup, onMount, Show, For } from "solid-js";
import { analogClockEnabled, bgMode } from "../../features";

// Precompute static geometry outside component to eliminate render-time heap allocation
const HOUR_TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 * Math.PI) / 180;
  const isMajor = i % 3 === 0;
  const innerR = isMajor ? 116 : 124;
  const outerR = 138;
  return {
    x1: 150 + innerR * Math.sin(angle),
    y1: 150 - innerR * Math.cos(angle),
    x2: 150 + outerR * Math.sin(angle),
    y2: 150 - outerR * Math.cos(angle),
    isMajor,
    num: i === 0 ? 12 : i,
    tx: 150 + 104 * Math.sin(angle),
    ty: 150 - 104 * Math.cos(angle),
  };
});

const MINUTE_DOTS = Array.from({ length: 60 }, (_, i) => {
  if (i % 5 === 0) return null; // skip hour tick spots
  const angle = (i * 6 * Math.PI) / 180;
  const r = 136;
  return {
    cx: 150 + r * Math.sin(angle),
    cy: 150 - r * Math.cos(angle),
  };
}).filter(Boolean);

export default function AnalogWatch() {
  const [angles, setAngles] = createSignal({
    hour: 0,
    minute: 0,
    second: 0,
  });

  let lastTimestamp = 0;
  let cumulativeSeconds = 0;
  let cumulativeMinutes = 0;
  let cumulativeHours = 0;
  let isInitialized = false;

  const updateClock = () => {
    const now = new Date();
    const sec = now.getSeconds();
    const min = now.getMinutes();
    const hr = now.getHours() % 12;

    if (!isInitialized) {
      cumulativeSeconds = sec;
      cumulativeMinutes = min + sec / 60;
      cumulativeHours = hr + min / 60 + sec / 3600;
      lastTimestamp = now.getTime();
      isInitialized = true;
    } else {
      const nowMs = now.getTime();
      const elapsedSeconds = Math.round((nowMs - lastTimestamp) / 1000);
      lastTimestamp = nowMs;
      const step = Math.max(1, elapsedSeconds);
      cumulativeSeconds += step;
      cumulativeMinutes += step / 60;
      cumulativeHours += step / 3600;

      // Resynchronize strictly forward to eliminate 59s -> 0s rewind spin
      const currentSecRem = cumulativeSeconds % 60;
      if (currentSecRem !== sec) {
        let diff = sec - currentSecRem;
        if (diff < 0) diff += 60;
        cumulativeSeconds += diff;
        cumulativeMinutes += diff / 60;
        cumulativeHours += diff / 3600;
      }
    }

    setAngles({
      hour: cumulativeHours * 30,
      minute: cumulativeMinutes * 6,
      second: cumulativeSeconds * 6,
    });
  };

  onMount(() => {
    updateClock();
    const timer = setInterval(updateClock, 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        updateClock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    onCleanup(() => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    });
  });

  const isVisible = () => analogClockEnabled() && bgMode() !== "wallpaper";

  return (
    <Show when={isVisible()}>
      <div
        style={{ contain: "strict", transform: "translateZ(0)" }}
        class="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <div class="relative flex items-center justify-center opacity-60 transition-opacity duration-500">
          {/* Subtle Ambient Glow Behind Grand Dial */}
          <div
            style={{
              background:
                "radial-gradient(circle, var(--color-primary-glow) 0%, transparent 70%)",
            }}
            class="absolute h-[550px] w-[550px] sm:h-[700px] sm:w-[700px] md:h-[820px] md:w-[820px] rounded-full blur-3xl opacity-35 pointer-events-none"
          />

          <svg
            viewBox="0 0 300 300"
            class="h-[480px] w-[480px] sm:h-[620px] sm:w-[620px] md:h-[740px] md:w-[740px] lg:h-[820px] lg:w-[820px] max-w-[92vw] max-h-[92vh] drop-shadow-2xl"
            style={{
              color: "var(--color-primary)",
            }}
          >
            {/* Outer Subtle Dial Rim */}
            <circle
              cx="150"
              cy="150"
              r="142"
              fill="none"
              stroke="currentColor"
              stroke-width="1.2"
              stroke-opacity="0.35"
            />

            {/* Precision Dashed Inner Ring */}
            <circle
              cx="150"
              cy="150"
              r="120"
              fill="none"
              stroke="currentColor"
              stroke-width="0.9"
              stroke-dasharray="2, 4"
              stroke-opacity="0.25"
            />

            {/* Inner Hub Track */}
            <circle
              cx="150"
              cy="150"
              r="60"
              fill="none"
              stroke="currentColor"
              stroke-width="0.8"
              stroke-opacity="0.18"
            />

            {/* 60 Minute Micro Dots */}
            <For each={MINUTE_DOTS}>
              {(dot) => (
                <circle
                  cx={dot.cx}
                  cy={dot.cy}
                  r="1.2"
                  fill="currentColor"
                  fill-opacity="0.35"
                />
              )}
            </For>

            {/* 12 Hour Ticks & Cardinal Numbers */}
            <For each={HOUR_TICKS}>
              {(tick) => (
                <>
                  <line
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke="currentColor"
                    stroke-width={tick.isMajor ? "2.4" : "1.4"}
                    stroke-linecap="round"
                    stroke-opacity={tick.isMajor ? "0.75" : "0.35"}
                  />
                  {tick.isMajor && (
                    <text
                      x={tick.tx}
                      y={tick.ty + 3.5}
                      font-family="var(--font-mono)"
                      font-size="9"
                      font-weight="700"
                      text-anchor="middle"
                      fill="currentColor"
                      fill-opacity="0.70"
                    >
                      {tick.num}
                    </text>
                  )}
                </>
              )}
            </For>

            {/* Hour Hand */}
            <line
              x1="150"
              y1="150"
              x2="150"
              y2="90"
              stroke="currentColor"
              stroke-width="3.6"
              stroke-linecap="round"
              stroke-opacity="0.85"
              style={{
                transform: `rotate(${angles().hour}deg)`,
                "transform-origin": "150px 150px",
                transition: "transform 0.3s cubic-bezier(0.4, 2.08, 0.55, 0.44)",
              }}
            />

            {/* Minute Hand */}
            <line
              x1="150"
              y1="150"
              x2="150"
              y2="62"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-opacity="0.85"
              style={{
                transform: `rotate(${angles().minute}deg)`,
                "transform-origin": "150px 150px",
                transition: "transform 0.3s cubic-bezier(0.4, 2.08, 0.55, 0.44)",
              }}
            />

            {/* Second Hand (with Tail Counter-balance) */}
            <g
              style={{
                transform: `rotate(${angles().second}deg)`,
                "transform-origin": "150px 150px",
                transition: "transform 0.18s cubic-bezier(0.4, 2.3, 0.55, 0.44)",
              }}
            >
              <line
                x1="150"
                y1="174"
                x2="150"
                y2="46"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-opacity="0.95"
              />
              {/* Second Hand Tail Dot */}
              <circle
                cx="150"
                cy="174"
                r="2.2"
                fill="currentColor"
                fill-opacity="0.9"
              />
            </g>

            {/* Center Pivot Hub */}
            <circle
              cx="150"
              cy="150"
              r="4.5"
              fill="currentColor"
              fill-opacity="0.95"
            />
            <circle
              cx="150"
              cy="150"
              r="2"
              fill="var(--color-bg-primary)"
            />
          </svg>
        </div>
      </div>
    </Show>
  );
}
