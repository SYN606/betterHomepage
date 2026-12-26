function getExtensionApi() {
  if (typeof globalThis === "undefined") return null;
  return globalThis.browser || globalThis.chrome || null;
}

export function getExtensionUrl(path = "index.html") {
  const api = getExtensionApi();
  if (api?.runtime?.getURL) {
    return api.runtime.getURL(path);
  }
  if (typeof window !== "undefined") {
    return `${window.location.origin}/${path}`;
  }
  return "about:blank";
}

export function openUrl(url) {
  if (!url) return;
  const api = getExtensionApi();
  if (api?.tabs?.create) {
    try {
      const result = api.tabs.create({ url });
      if (result && typeof result.catch === "function") {
        result.catch(() => {
          window.open(url, "_blank", "noopener,noreferrer");
        });
      }
      return;
    } catch {
      // Fallback to window.open below
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * Open one or more URLs reliably. Uses extension tabs.create when available
 * so multi-tab OSINT lookups aren't suppressed by popup blockers.
 */
export function openUrls(urls) {
  if (!Array.isArray(urls)) return;
  urls.forEach((url, index) => {
    const api = getExtensionApi();
    if (api?.tabs?.create) {
      try {
        const result = api.tabs.create({ url, active: index === 0 });
        if (result && typeof result.catch === "function") {
          result.catch(() => {
            window.open(url, "_blank", "noopener,noreferrer");
          });
        }
        return;
      } catch {
        // Fallback below
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  });
}
