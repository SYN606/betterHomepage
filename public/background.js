(function () {
  const api = globalThis.browser || globalThis.chrome;
  if (!api?.tabs || !api?.storage?.local) return;

  const STORAGE_KEY = "usageStats";
  const IGNORED_KEY = "usageIgnoredDomains";
  const MAX_RETENTION_DAYS = 30;
  const MAX_SINGLE_FLUSH_SEC = 3600;

  let activeDomain = null;
  let startedAt = null;
  let isIdle = false;
  let flushQueue = Promise.resolve();

  function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function extractDomain(url) {
    if (!url || typeof url !== "string") return null;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return null;
      }
      return parsed.hostname.toLowerCase().replace(/^www\./, "") || null;
    } catch {
      return null;
    }
  }

  function pruneOldDays(stats, now = new Date()) {
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - MAX_RETENTION_DAYS);
    const cutoffKey = getLocalDateKey(cutoff);

    const next = {};
    for (const [dateKey, domains] of Object.entries(stats || {})) {
      if (dateKey >= cutoffKey && domains && typeof domains === "object") {
        next[dateKey] = domains;
      }
    }
    return next;
  }

  function recordDuration(domain, seconds) {
    if (!domain || seconds < 1) return Promise.resolve();
    const clamped = Math.min(seconds, MAX_SINGLE_FLUSH_SEC);

    flushQueue = flushQueue
      .then(async () => {
        const data = await api.storage.local.get([STORAGE_KEY, IGNORED_KEY]);
        const ignored = Array.isArray(data?.[IGNORED_KEY]) ? data[IGNORED_KEY] : [];
        if (ignored.includes(domain)) return;

        const todayKey = getLocalDateKey();
        const stats = pruneOldDays(data?.[STORAGE_KEY] || {});
        const dayStats = stats[todayKey] ? { ...stats[todayKey] } : {};
        dayStats[domain] = (dayStats[domain] || 0) + clamped;
        stats[todayKey] = dayStats;

        await api.storage.local.set({ [STORAGE_KEY]: stats });
      })
      .catch(() => {
        // Ignore storage write errors
      });

    return flushQueue;
  }

  function flushElapsed() {
    if (!activeDomain || !startedAt) return Promise.resolve();
    const now = Date.now();
    const elapsedSec = Math.floor((now - startedAt) / 1000);
    const domain = activeDomain;
    startedAt = now;
    return recordDuration(domain, elapsedSec);
  }

  async function setActiveFromTab(tab) {
    if (isIdle || !tab) {
      await flushElapsed();
      activeDomain = null;
      startedAt = null;
      return;
    }
    const domain = extractDomain(tab.url);
    if (domain && domain === activeDomain && startedAt !== null) {
      return;
    }
    await flushElapsed();
    activeDomain = domain;
    startedAt = domain ? Date.now() : null;
  }

  async function syncCurrentActiveTab() {
    try {
      const tabs = await api.tabs.query({ active: true, lastFocusedWindow: true });
      await setActiveFromTab(tabs?.[0] || null);
    } catch {
      activeDomain = null;
      startedAt = null;
    }
  }

  api.tabs.onActivated.addListener(async (activeInfo) => {
    try {
      const tab = await api.tabs.get(activeInfo.tabId);
      await setActiveFromTab(tab);
    } catch {
      await flushElapsed();
      activeDomain = null;
      startedAt = null;
    }
  });

  api.tabs.onUpdated.addListener(async (_tabId, changeInfo, tab) => {
    if (!tab?.active) return;
    if (changeInfo.url || changeInfo.status === "complete") {
      await setActiveFromTab(tab);
    }
  });

  if (api.windows?.onFocusChanged) {
    api.windows.onFocusChanged.addListener(async (windowId) => {
      if (windowId === api.windows.WINDOW_ID_NONE) {
        await flushElapsed();
        activeDomain = null;
        startedAt = null;
        return;
      }
      await syncCurrentActiveTab();
    });
  }

  if (api.idle?.onStateChanged) {
    try {
      api.idle.setDetectionInterval?.(60);
    } catch {
      // Ignore if unsupported
    }
    api.idle.onStateChanged.addListener(async (newState) => {
      if (newState === "active") {
        isIdle = false;
        await syncCurrentActiveTab();
      } else {
        isIdle = true;
        await flushElapsed();
        activeDomain = null;
        startedAt = null;
      }
    });
  }

  if (api.runtime?.onMessage) {
    api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type === "FLUSH_USAGE") {
        flushElapsed().then(() => sendResponse?.({ ok: true }));
        return true;
      }
      return false;
    });
  }

  syncCurrentActiveTab();
})();
