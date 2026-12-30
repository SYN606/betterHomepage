import { getExtensionApi } from "./browserApi";
import { getLocalDateKey } from "./clock";
import { readJsonStorage, removeStorage, writeJsonStorage } from "./storage";

const STATS_KEY = "usageStats";
const IGNORED_KEY = "usageIgnoredDomains";

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hours}h ${remMins}m` : `${hours}h`;
}

function getLastNDays(days = 7, now = new Date()) {
  const result = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    const key = getLocalDateKey(d);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    result.push({ key, label, isToday: offset === 0 });
  }
  return result;
}

export function summarizeUsage(
  stats = {},
  { days = 7, ignored = [], now = new Date() } = {}
) {
  const ignoredSet = new Set(Array.isArray(ignored) ? ignored : []);
  const todayKey = getLocalDateKey(now);
  const dayBuckets = getLastNDays(days, now);

  const todayMap = stats?.[todayKey] || {};
  const todayEntries = Object.entries(todayMap)
    .filter(([domain, sec]) => !ignoredSet.has(domain) && Number(sec) > 0)
    .sort((a, b) => b[1] - a[1]);

  const todayTotal = todayEntries.reduce((sum, [, sec]) => sum + sec, 0);
  const topDaySec = todayEntries[0]?.[1] || 0;

  const todaySites = todayEntries.map(([domain, seconds]) => ({
    domain,
    seconds,
    share: todayTotal > 0 ? Math.round((seconds / todayTotal) * 100) : 0,
    barWidth: topDaySec > 0 ? Math.max(4, Math.round((seconds / topDaySec) * 100)) : 0,
  }));

  let weekTotal = 0;
  let maxDailySeconds = 0;
  const dailyTotals = dayBuckets.map(({ key, label, isToday }) => {
    const raw = stats?.[key] || {};
    let seconds = 0;
    for (const [domain, val] of Object.entries(raw)) {
      if (!ignoredSet.has(domain) && Number(val) > 0) {
        seconds += Number(val);
      }
    }
    weekTotal += seconds;
    if (seconds > maxDailySeconds) maxDailySeconds = seconds;
    return { key, label, seconds, isToday };
  });

  return {
    todayTotal,
    todaySites,
    weekTotal,
    dailyTotals,
    maxDailySeconds,
  };
}

async function readLocalStore(keys, fallbacks) {
  const api = getExtensionApi();
  if (api?.storage?.local?.get) {
    try {
      const data = await api.storage.local.get(keys);
      return data || {};
    } catch {
      // Fallback to localStorage below
    }
  }
  const result = {};
  for (const key of keys) {
    result[key] = readJsonStorage(key, fallbacks[key]);
  }
  return result;
}

async function writeLocalStore(key, value) {
  const api = getExtensionApi();
  if (api?.storage?.local?.set) {
    try {
      await api.storage.local.set({ [key]: value });
      return;
    } catch {
      // Fallback to localStorage below
    }
  }
  if (value === null) {
    removeStorage(key);
  } else {
    writeJsonStorage(key, value);
  }
}

export async function loadUsageData() {
  const api = getExtensionApi();
  if (api?.runtime?.sendMessage) {
    try {
      await api.runtime.sendMessage({ type: "FLUSH_USAGE" });
    } catch {
      // Background may be unavailable or idle; continue reading storage
    }
  }

  const data = await readLocalStore([STATS_KEY, IGNORED_KEY], {
    [STATS_KEY]: {},
    [IGNORED_KEY]: [],
  });
  return {
    stats: data[STATS_KEY] || {},
    ignored: Array.isArray(data[IGNORED_KEY]) ? data[IGNORED_KEY] : [],
  };
}

async function updateIgnoredDomains(updater) {
  const data = await readLocalStore([IGNORED_KEY], { [IGNORED_KEY]: [] });
  const current = Array.isArray(data[IGNORED_KEY]) ? data[IGNORED_KEY] : [];
  const next = updater(current);
  if (next !== current) {
    await writeLocalStore(IGNORED_KEY, next);
  }
  return next;
}

export function ignoreUsageDomain(domain) {
  return updateIgnoredDomains((list) =>
    !domain || list.includes(domain) ? list : [...list, domain]
  );
}

export function unignoreUsageDomain(domain) {
  return updateIgnoredDomains((list) => list.filter((d) => d !== domain));
}

export function clearUsageHistory() {
  return writeLocalStore(STATS_KEY, {});
}
