import { createEffect, createSignal, onCleanup, Show } from "solid-js";
import {
  clockHourFormat,
  getClockDisplayParts,
  getTimePartsInTimezone,
  heroName,
  readJsonStorage,
  selectedTimezone,
  setHeroName,
  showSeconds,
  subscribeClock,
  writeJsonStorage,
} from "../../features";

const GREETINGS = {
  morning: [
    "Good Morning",
    "A fresh start",
    "Morning calm",
    "New day, new focus",
    "Early stillness",
  ],
  afternoon: [
    "Good Afternoon",
    "Stay focused",
    "Steady pace",
    "Focused hours",
    "Midday calm",
  ],
  evening: [
    "Good Evening",
    "Evening calm",
    "Time to slow down",
    "Soft focus",
    "Gentle pace",
  ],
  night: [
    "Good Night",
    "Quiet hours",
    "Stillness",
    "After hours",
    "Late focus",
  ],
};

export default function HeroTitle() {
  const [draftName, setDraftName] = createSignal("");
  const [editing, setEditing] = createSignal(false);
  const [greeting, setGreeting] = createSignal("");
  const [clock, setClock] = createSignal({
    hours: "00",
    minutes: "00",
    seconds: "00",
    period: "AM",
    dateLabel: "",
  });

  let isCancelling = false;
  let lastPeriod = null;
  let lastDateKey = null;
  let nameInputRef;

  function getPeriod(hour) {
    if (hour >= 5 && hour < 12) return "morning";
    if (hour >= 12 && hour < 17) return "afternoon";
    if (hour >= 17 && hour < 21) return "evening";
    return "night";
  }

  function updateGreeting(date = new Date(), tz = "", force = false) {
    const { hour, dateKey: today } = getTimePartsInTimezone(date, tz);
    const currentPeriod = getPeriod(hour);
    const storageKey = "heroGreetingCache";

    if (!force && currentPeriod === lastPeriod && today === lastDateKey && greeting()) {
      return;
    }

    lastPeriod = currentPeriod;
    lastDateKey = today;

    const cached = readJsonStorage(storageKey, null);
    if (!force && cached && cached.date === today && cached.period === currentPeriod && cached.text) {
      setGreeting(cached.text);
      return;
    }

    const options = GREETINGS[currentPeriod];
    const selected = options[Math.floor(Math.random() * options.length)];
    writeJsonStorage(storageKey, { date: today, period: currentPeriod, text: selected });
    setGreeting(selected);
  }

  function startEditing() {
    isCancelling = false;
    setDraftName(heroName());
    setEditing(true);
    requestAnimationFrame(() => nameInputRef?.focus());
  }

  function commitName(value) {
    setHeroName(value);
    setEditing(false);
  }

  function cancelEditing() {
    isCancelling = true;
    setEditing(false);
  }

  createEffect(() => {
    const tz = selectedTimezone();
    const format = clockHourFormat();

    const unsubscribe = subscribeClock((now) => {
      setClock(getClockDisplayParts(now, tz, format));
      updateGreeting(now, tz, false);
    });

    onCleanup(unsubscribe);
  });

  const getGreetingText = () => {
    const trimmed = heroName().trim();
    return trimmed ? `${greeting()}, ${trimmed}` : greeting();
  };

  return (
    <section class="animate-enter flex w-full flex-col items-center justify-center gap-3 px-4 text-center select-none">
      {/* Subtle Minimalist Greeting Line (click to edit name) */}
      <Show
        when={editing()}
        fallback={
          <button
            type="button"
            onClick={startEditing}
            title="Click to set or change your name"
            aria-label={`${getGreetingText()}. Activate to edit your name.`}
            class="cursor-pointer rounded-full px-4 py-1 text-sm font-medium tracking-[0.14em] text-text-muted uppercase transition-colors hover:bg-primary-soft/60 hover:text-text-primary"
          >
            {getGreetingText()}
          </button>
        }
      >
        <input
          ref={nameInputRef}
          type="text"
          value={draftName()}
          placeholder="Enter your name"
          aria-label="Your display name"
          onInput={(e) => setDraftName(e.currentTarget.value)}
          onBlur={(e) => {
            if (!isCancelling) commitName(e.currentTarget.value);
            isCancelling = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitName(e.currentTarget.value);
            else if (e.key === "Escape") cancelEditing();
          }}
          class="panel-input w-64 max-w-[90vw] rounded-full px-4 py-1 text-center text-sm font-medium text-text-primary placeholder:text-text-muted outline-none"
        />
      </Show>

      {/* Centerpiece Large Digital Sakura Clock */}
      <div class="flex items-end justify-center gap-3 sm:gap-4" aria-live="off">
        <h1
          class="sakura-clock-digits flex items-baseline font-light"
          style={{ "font-size": "clamp(3.75rem, 11.5vw, 7.25rem)" }}
        >
          <span>{clock().hours}</span>
          <span
            class="mx-0.5 sm:mx-1 font-extralight"
            style={{ color: "var(--color-rose-gold)" }}
          >
            :
          </span>
          <Show when={clock().minutes} keyed>
            {(m) => <span class="animate-digit-tick">{m}</span>}
          </Show>
        </h1>

        {/* Seconds + AM/PM Vertical Stack */}
        <Show when={showSeconds() || clock().period}>
          <div class="flex flex-col items-start justify-end gap-1.5 pb-2 sm:pb-3.5">
            <Show when={clock().period}>
              <span
                class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                style={{
                  "background-color": "var(--color-primary-soft)",
                  color: "var(--color-primary-deep)",
                }}
              >
                {clock().period}
              </span>
            </Show>

            <Show when={showSeconds()}>
              <Show when={clock().seconds} keyed>
                {(s) => (
                  <span
                    class="animate-digit-tick font-mono text-xl sm:text-2xl font-normal leading-none text-text-muted"
                    style={{ "font-variant-numeric": "tabular-nums" }}
                  >
                    {s}
                  </span>
                )}
              </Show>
            </Show>
          </div>
        </Show>
      </div>

      {/* Minimalist Date Display with Delicate Rose-Gold Dividers */}
      <div class="flex items-center justify-center gap-3 pt-0.5">
        <span
          class="hidden sm:inline-block h-px w-8"
          style={{ "background-color": "rgba(200, 155, 150, 0.42)" }}
        />
        <p class="text-sm sm:text-[15px] font-medium tracking-[0.12em] text-text-secondary">
          {clock().dateLabel}
        </p>
        <span
          class="hidden sm:inline-block h-px w-8"
          style={{ "background-color": "rgba(200, 155, 150, 0.42)" }}
        />
      </div>
    </section>
  );
}
