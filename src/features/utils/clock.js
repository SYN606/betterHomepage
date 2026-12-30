const subscribers = new Set();
const formatterCache = new Map();
let timeoutId = null;
let visibilityAttached = false;

function getCachedFormatter(key, locale, options) {
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter;
}

function notifyAll() {
  const now = new Date();
  for (const listener of subscribers) {
    try {
      listener(now);
    } catch {
      // Isolate subscriber errors so remaining listeners and ticks continue
    }
  }
}

function scheduleNextTick() {
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  if (subscribers.size === 0) return;

  const delay = Math.max(50, 1000 - (Date.now() % 1000));
  timeoutId = setTimeout(() => {
    notifyAll();
    scheduleNextTick();
  }, delay);
}

function handleVisibilityChange() {
  if (document.visibilityState === "visible" && subscribers.size > 0) {
    notifyAll();
    scheduleNextTick();
  }
}

/**
 * Subscribe to a shared wall-clock tick aligned to the start of each second.
 * Automatically starts when the first listener subscribes and cleans up on zero listeners.
 */
export function subscribeClock(listener) {
  subscribers.add(listener);
  listener(new Date());

  if (!visibilityAttached && typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
    visibilityAttached = true;
  }

  if (timeoutId === null) {
    scheduleNextTick();
  }

  return () => {
    subscribers.delete(listener);
    if (subscribers.size === 0) {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (visibilityAttached && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        visibilityAttached = false;
      }
    }
  };
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns wall-clock parts (24h hour, minute, second, YYYY-MM-DD) for the given IANA timezone.
 * Falls back to the browser's local timezone when timeZone is empty or invalid.
 */
export function getTimePartsInTimezone(date = new Date(), timeZone = "") {
  if (!timeZone) {
    return {
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      dateKey: getLocalDateKey(date),
    };
  }

  try {
    const formatter = getCachedFormatter(`parts|${timeZone}`, "en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type) => parts.find((p) => p.type === type)?.value || "0";

    let hour = Number(get("hour"));
    if (hour === 24) hour = 0;
    const minute = Number(get("minute"));
    const second = Number(get("second"));
    const dateKey = `${get("year")}-${get("month")}-${get("day")}`;

    return { hour, minute, second, dateKey };
  } catch {
    return {
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      dateKey: getLocalDateKey(date),
    };
  }
}

/**
 * Returns formatted clock digits, AM/PM indicator, and minimalist date string
 * for the selected IANA timezone and 12h/24h preference.
 */
export function getClockDisplayParts(
  date = new Date(),
  timeZone = "",
  hourFormat = "12h"
) {
  const { hour, minute, second } = getTimePartsInTimezone(date, timeZone);

  let displayHour = hour;
  let period = "";
  if (hourFormat === "12h") {
    period = hour >= 12 ? "PM" : "AM";
    displayHour = hour % 12;
    if (displayHour === 0) displayHour = 12;
  }

  let dateLabel = "";
  const dateOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  try {
    const formatter = getCachedFormatter(`date|${timeZone}`, "en-US", {
      ...dateOptions,
      ...(timeZone ? { timeZone } : {}),
    });
    dateLabel = formatter.format(date);
  } catch {
    dateLabel = date.toLocaleDateString("en-US", dateOptions);
  }

  return {
    hours: String(displayHour).padStart(2, "0"),
    minutes: String(minute).padStart(2, "0"),
    seconds: String(second).padStart(2, "0"),
    period,
    dateLabel,
  };
}
