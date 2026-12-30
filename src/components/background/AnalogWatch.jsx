import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import {
  analogClockEnabled,
  bgMode,
  getTimePartsInTimezone,
  selectedTimezone,
  subscribeClock,
} from "../../features";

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
  if (i % 5 === 0) return null;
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

  const isVisible = () => analogClockEnabled() && bgMode() !== "wallpaper";

  // Subscribe only while visible; re-sync when timezone changes
  createEffect(() => {
    if (!isVisible()) return;
    const tz = selectedTimezone();

    let prevSec = null;
    let prevMin = null;
    let prevHr = null;
    let secondTurns = 0;
    let minuteTurns = 0;
    let hourTurns = 0;

    const unsubscribe = subscribeClock((now) => {
      const { hour, minute: min, second: sec } = getTimePartsInTimezone(now, tz);
      const hr = hour % 12;

      if (prevSec !== null && sec < prevSec) secondTurns += 1;
      if (prevMin !== null && min < prevMin) minuteTurns += 1;
      if (prevHr !== null && hr < prevHr) hourTurns += 1;

      prevSec = sec;
      prevMin = min;
      prevHr = hr;

      setAngles({
        hour: hourTurns * 360 + (hr + min / 60 + sec / 3600) * 30,
        minute: minuteTurns * 360 + (min + sec / 60) * 6,
        second: secondTurns * 360 + sec * 6,
      });
    });

    onCleanup(unsubscribe);
  });

  return (
    <Show when={isVisible()}>
      <div
        aria-hidden="true"
        style={{ contain: "strict", transform: "translateZ(0)" }}
        class="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        <div class="relative flex items-center justify-center opacity-75">
          {/* Soft ambient rose-gold halo behind dial */}
          <div
            style={{
              background:
                "radial-gradient(circle, var(--color-primary-glow) 0%, transparent 66%)",
            }}
            class="absolute h-[580px] w-[580px] sm:h-[740px] sm:w-[740px] md:h-[860px] md:w-[860px] rounded-full pointer-events-none"
          />

          <svg
            viewBox="0 0 300 300"
            class="h-[520px] w-[520px] sm:h-[660px] sm:w-[660px] md:h-[780px] md:w-[780px] lg:h-[880px] lg:w-[880px] max-w-[94vw] max-h-[94vh]"
            style={{ color: "#E6DCE2" }}
          >
            <defs>
              <linearGradient id="rose-gold-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ "stop-color": "var(--color-primary)", "stop-opacity": 0.94 }} />
                <stop offset="50%" style={{ "stop-color": "var(--color-cyber-cyan)", "stop-opacity": 0.72 }} />
                <stop offset="100%" style={{ "stop-color": "var(--color-cyber-red)", "stop-opacity": 0.86 }} />
              </linearGradient>
            </defs>

            {/* Highlighted Rose-Gold & Sakura Outer Dial Rim */}
            <circle
              cx="150"
              cy="150"
              r="142"
              fill="none"
              stroke="url(#rose-gold-rim)"
              stroke-width="1.6"
            />

            {/* Precision Dashed Inner Ring */}
            <circle
              cx="150"
              cy="150"
              r="120"
              fill="none"
              stroke="currentColor"
              stroke-width="0.8"
              stroke-dasharray="2, 4"
              stroke-opacity="0.22"
            />

            {/* Inner Hub Track */}
            <circle
              cx="150"
              cy="150"
              r="60"
              fill="none"
              stroke="currentColor"
              stroke-width="0.7"
              stroke-opacity="0.16"
            />

            {/* 60 Minute Micro Dots */}
            <For each={MINUTE_DOTS}>
              {(dot) => (
                <circle
                  cx={dot.cx}
                  cy={dot.cy}
                  r="1.15"
                  fill="currentColor"
                  fill-opacity="0.32"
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
                    stroke-width={tick.isMajor ? "2.6" : "1.5"}
                    stroke-linecap="round"
                    stroke-opacity={tick.isMajor ? "0.9" : "0.48"}
                  />
                  {tick.isMajor && (
                    <text
                      x={tick.tx}
                      y={tick.ty + 3.5}
                      font-family="var(--font-mono)"
                      font-size="11"
                      font-weight="700"
                      text-anchor="middle"
                      fill="var(--color-primary)"
                      fill-opacity="0.92"
                    >
                      {tick.num}
                    </text>
                  )}
                </>
              )}
            </For>

            {/* Hour Hand (smooth wrap-safe glide) */}
            <line
              x1="150"
              y1="150"
              x2="150"
              y2="90"
              stroke="currentColor"
              stroke-width="3.4"
              stroke-linecap="round"
              stroke-opacity="0.88"
              style={{
                transform: `rotate(${angles().hour}deg)`,
                "transform-origin": "150px 150px",
                transition: "transform 0.5s ease-out",
              }}
            />

            {/* Minute Hand (smooth wrap-safe glide) */}
            <line
              x1="150"
              y1="150"
              x2="150"
              y2="62"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-opacity="0.88"
              style={{
                transform: `rotate(${angles().minute}deg)`,
                "transform-origin": "150px 150px",
                transition: "transform 0.45s ease-out",
              }}
            />

            {/* Second Hand (crisp mechanical tick) */}
            <g
              style={{
                transform: `rotate(${angles().second}deg)`,
                "transform-origin": "150px 150px",
                transition: "transform 0.18s cubic-bezier(0.32, 1.56, 0.64, 1)",
              }}
            >
              <line
                x1="150"
                y1="174"
                x2="150"
                y2="46"
                stroke="var(--color-dial-second)"
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-opacity="0.94"
              />
              <circle
                cx="150"
                cy="174"
                r="2.2"
                fill="var(--color-dial-second)"
                fill-opacity="0.94"
              />
            </g>

            {/* Center Pivot Hub */}
            <circle
              cx="150"
              cy="150"
              r="4.2"
              fill="var(--color-rose-gold)"
              fill-opacity="0.95"
            />
            <circle
              cx="150"
              cy="150"
              r="1.9"
              fill="var(--color-bg-primary)"
            />
          </svg>
        </div>
      </div>
    </Show>
  );
}
