import { For, Show } from "solid-js";
import { activeTheme, bgMode, breathingEnabled } from "../../features";

// Reusable delicate 5-petal white sakura flower with soft pink center & rose-gold stamens
function Blossom(props) {
  const r = () => props.scale || 1;
  return (
    <g
      transform={`translate(${props.x} ${props.y}) rotate(${props.rotate || 0}) scale(${r()})`}
    >
      {/* 5 notched cherry blossom petals */}
      <For each={[0, 72, 144, 216, 288]}>
        {(deg) => (
          <path
            transform={`rotate(${deg})`}
            d="M0,0 C-7,-6 -13,-16 -6,-26 C-3,-30 -1,-26 0,-23 C1,-26 3,-30 6,-26 C13,-16 7,-6 0,0 Z"
            fill="url(#sakura-petal-grad)"
            stroke="rgba(244, 182, 200, 0.35)"
            stroke-width="0.55"
          />
        )}
      </For>
      {/* Soft blush inner core */}
      <circle r="4.6" fill="#F4B6C8" fill-opacity="0.65" />
      {/* Tiny rose-gold stamen dots */}
      <For each={[0, 60, 120, 180, 240, 300]}>
        {(deg) => (
          <g transform={`rotate(${deg})`}>
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-8"
              stroke="#D2A7A1"
              stroke-width="0.55"
              stroke-opacity="0.8"
            />
            <circle cx="0" cy="-8.5" r="1.05" fill="#E3BFB9" />
          </g>
        )}
      </For>
      <circle r="1.4" fill="#D2A7A1" fill-opacity="0.9" />
    </g>
  );
}

// Closed sakura bud for natural branch balance
function Bud(props) {
  return (
    <g
      transform={`translate(${props.x} ${props.y}) rotate(${props.rotate || 0}) scale(${props.scale || 1})`}
    >
      <path
        d="M0,0 C-4,-4 -5,-11 0,-15 C5,-11 4,-4 0,0 Z"
        fill="#F4B6C8"
        fill-opacity="0.78"
        stroke="rgba(190, 120, 138, 0.35)"
        stroke-width="0.5"
      />
      <path
        d="M-3,-2 C0,-1 3,-2 3,-2"
        stroke="#8C6B6E"
        stroke-width="0.8"
        stroke-linecap="round"
        fill="none"
      />
    </g>
  );
}

// Precomputed lightweight floating petals
const FLOATING_PETALS = [
  { left: "14%", staticTop: "18%", size: 11, duration: "19s", delay: "-3s", variant: "a", opacity: 0.72 },
  { left: "26%", staticTop: "68%", size: 9, duration: "24s", delay: "-11s", variant: "b", opacity: 0.6 },
  { left: "42%", staticTop: "24%", size: 12, duration: "22s", delay: "-6s", variant: "a", opacity: 0.5 },
  { left: "58%", staticTop: "76%", size: 8, duration: "27s", delay: "-16s", variant: "b", opacity: 0.55 },
  { left: "73%", staticTop: "28%", size: 11, duration: "21s", delay: "-9s", variant: "a", opacity: 0.68 },
  { left: "86%", staticTop: "62%", size: 9, duration: "25s", delay: "-14s", variant: "b", opacity: 0.62 },
  { left: "8%", staticTop: "46%", size: 8, duration: "26s", delay: "-19s", variant: "b", opacity: 0.58 },
  { left: "64%", staticTop: "16%", size: 10, duration: "23s", delay: "-2s", variant: "a", opacity: 0.52 },
];

export default function SakuraBackdrop() {
  const isVisible = () => bgMode() !== "wallpaper";
  const isCyber = () => activeTheme() === "cyberpunk";

  return (
    <Show when={isVisible()}>
      <div
        aria-hidden="true"
        style={{ contain: "layout style" }}
        class="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <Show
          when={!isCyber()}
          fallback={
            /* Tri-Color Cyberpunk HUD Accents (Yellow • Cyan-Blue • Neon Red) */
            <>
              <div class="absolute top-20 left-6 h-16 w-16 border-t-2 border-l-2 border-[#FFE600]/65" />
              <div class="absolute top-20 right-6 h-16 w-16 border-t-2 border-r-2 border-[#00F0FF]/60" />
              <div class="absolute bottom-6 left-6 h-16 w-16 border-b-2 border-l-2 border-[#00F0FF]/55" />
              <div class="absolute bottom-6 right-6 h-16 w-16 border-b-2 border-r-2 border-[#FF2A5F]/65" />

              {/* Subtle side accent bars */}
              <div class="absolute top-1/2 left-0 -translate-y-1/2 h-24 w-[3px] bg-gradient-to-b from-transparent via-[#FFE600]/65 to-transparent" />
              <div class="absolute top-1/2 right-0 -translate-y-1/2 h-24 w-[3px] bg-gradient-to-b from-transparent via-[#FF2A5F]/65 to-transparent" />

              <div class="absolute bottom-8 left-24 hidden sm:flex items-center gap-2 font-mono text-[10px] tracking-[0.26em] uppercase text-[#00F0FF]/65">
                <span class="h-1.5 w-1.5 rounded-full bg-[#00F0FF]" />
                <span>SYS // 2077</span>
              </div>
              <div class="absolute bottom-8 right-24 hidden sm:flex items-center gap-2 font-mono text-[10px] tracking-[0.26em] uppercase text-[#FF2A5F]/75">
                <span class="h-1.5 w-1.5 rounded-full bg-[#FF2A5F] animate-pulse" />
                <span>LINK // ONLINE</span>
              </div>
            </>
          }
        >
        {/* Top-Left Sweeping White Sakura Branch */}
        <svg
          viewBox="0 0 640 480"
          fill="none"
          class={`absolute -top-4 -left-4 w-[380px] sm:w-[480px] lg:w-[580px] h-auto opacity-90 ${
            breathingEnabled() ? "sakura-branch-sway-tl" : ""
          }`}
        >
          <defs>
            <radialGradient id="sakura-petal-grad" cx="50%" cy="18%" r="85%">
              <stop offset="0%" stop-color="#FFF9FB" stop-opacity="0.94" />
              <stop offset="68%" stop-color="#F6DDE5" stop-opacity="0.88" />
              <stop offset="100%" stop-color="#F4B6C8" stop-opacity="0.76" />
            </radialGradient>
            <linearGradient id="branch-ink-tl" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#A88D93" stop-opacity="0.65" />
              <stop offset="65%" stop-color="#8A6D74" stop-opacity="0.48" />
              <stop offset="100%" stop-color="#D2A7A1" stop-opacity="0.32" />
            </linearGradient>
          </defs>

          {/* Main ink-wash curved branch */}
          <path
            d="M-12,38 C64,58 128,74 188,128 C236,172 304,196 392,190 C442,186 488,166 534,132"
            stroke="url(#branch-ink-tl)"
            stroke-width="6.5"
            stroke-linecap="round"
          />
          {/* Secondary upper twig */}
          <path
            d="M148,96 C198,64 252,44 334,36"
            stroke="url(#branch-ink-tl)"
            stroke-width="3.2"
            stroke-linecap="round"
          />
          {/* Secondary lower twig */}
          <path
            d="M188,128 C206,184 234,234 282,276"
            stroke="url(#branch-ink-tl)"
            stroke-width="2.6"
            stroke-linecap="round"
          />
          {/* Fine outer twig */}
          <path
            d="M366,190 C406,214 446,232 482,240"
            stroke="url(#branch-ink-tl)"
            stroke-width="1.8"
            stroke-linecap="round"
          />

          {/* Clustered White Sakura Blossoms (first blossom cleared past corner Settings icon) */}
          <Blossom x={128} y={84} scale={1.08} rotate={18} />
          <Blossom x={176} y={114} scale={0.92} rotate={42} />
          <Blossom x={232} y={54} scale={0.86} rotate={-16} />
          <Blossom x={294} y={40} scale={0.72} rotate={24} />
          <Blossom x={242} y={168} scale={1.04} rotate={-28} />
          <Blossom x={312} y={190} scale={0.84} rotate={12} />
          <Blossom x={392} y={188} scale={1.08} rotate={34} />
          <Blossom x={468} y={168} scale={0.78} rotate={-14} />
          <Blossom x={232} y={230} scale={0.74} rotate={52} />

          {/* Delicate Buds */}
          <Bud x={118} y={44} rotate={-32} scale={0.95} />
          <Bud x={338} y={32} rotate={68} scale={0.9} />
          <Bud x={534} y={132} rotate={54} scale={0.95} />
          <Bud x={282} y={276} rotate={132} scale={0.9} />
          <Bud x={482} y={240} rotate={106} scale={0.8} />
        </svg>

        {/* Bottom-Right Balancing White Sakura Branch */}
        <svg
          viewBox="0 0 640 480"
          fill="none"
          class={`absolute -bottom-6 -right-6 w-[360px] sm:w-[460px] lg:w-[560px] h-auto opacity-80 ${
            breathingEnabled() ? "sakura-branch-sway-br" : ""
          }`}
        >
          <defs>
            <linearGradient id="branch-ink-br" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#A88D93" stop-opacity="0.6" />
              <stop offset="65%" stop-color="#8A6D74" stop-opacity="0.44" />
              <stop offset="100%" stop-color="#D2A7A1" stop-opacity="0.28" />
            </linearGradient>
          </defs>

          <path
            d="M652,442 C572,418 504,382 436,326 C380,280 302,262 214,274 C168,280 128,298 92,326"
            stroke="url(#branch-ink-br)"
            stroke-width="6"
            stroke-linecap="round"
          />
          <path
            d="M472,354 C448,302 418,256 376,216"
            stroke="url(#branch-ink-br)"
            stroke-width="2.8"
            stroke-linecap="round"
          />
          <path
            d="M366,278 C328,318 286,356 232,384"
            stroke="url(#branch-ink-br)"
            stroke-width="2.2"
            stroke-linecap="round"
          />

          <Blossom x={552} y={404} scale={1.1} rotate={-22} />
          <Blossom x={468} y={356} scale={0.94} rotate={18} />
          <Blossom x={428} y={282} scale={0.86} rotate={-36} />
          <Blossom x={368} y={278} scale={1.06} rotate={24} />
          <Blossom x={288} y={268} scale={0.82} rotate={-12} />
          <Blossom x={208} y={278} scale={0.96} rotate={44} />
          <Blossom x={298} y={346} scale={0.78} rotate={-48} />

          <Bud x={374} y={214} rotate={-34} scale={0.92} />
          <Bud x={92} y={326} rotate={-118} scale={0.9} />
          <Bud x={232} y={384} rotate={-142} scale={0.85} />
        </svg>

        {/* Slowly Floating Sakura Petals */}
        <Show when={breathingEnabled()}>
          <For each={FLOATING_PETALS}>
            {(petal) => (
              <svg
                viewBox="0 0 20 20"
                style={{
                  left: petal.left,
                  "--static-top": petal.staticTop,
                  width: `${petal.size}px`,
                  height: `${petal.size}px`,
                  "animation-duration": petal.duration,
                  "animation-delay": petal.delay,
                  opacity: petal.opacity,
                }}
                class={`absolute -top-6 ${
                  petal.variant === "a" ? "sakura-petal-a" : "sakura-petal-b"
                }`}
              >
                <path
                  d="M10,1 C4,4 1,10 6,17 C8,19 9,16 10,14 C11,16 12,19 14,17 C19,10 16,4 10,1 Z"
                  fill={petal.variant === "a" ? "#F4B6C8" : "#FCE8EE"}
                  stroke="rgba(200, 155, 150, 0.32)"
                  stroke-width="0.6"
                />
              </svg>
            )}
          </For>
        </Show>
        </Show>
      </div>
    </Show>
  );
}
