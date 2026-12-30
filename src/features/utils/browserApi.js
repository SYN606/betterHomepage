import { activeCookieStoreId, DEFAULT_STORE_ID } from "./containerState";

export function getExtensionApi() {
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

function openTab(url, createProps = { url }) {
  const api = getExtensionApi();
  if (api?.tabs?.create) {
    const storeId = activeCookieStoreId();
    const propsWithContainer =
      storeId && storeId !== DEFAULT_STORE_ID
        ? { ...createProps, cookieStoreId: storeId }
        : createProps;

    try {
      const result = api.tabs.create(propsWithContainer);
      if (result && typeof result.catch === "function") {
        result.catch(() => {
          // Retry without cookieStoreId if the container was deleted or rejected
          if (propsWithContainer.cookieStoreId) {
            try {
              const retry = api.tabs.create(createProps);
              if (retry && typeof retry.catch === "function") {
                retry.catch(() => window.open(url, "_blank", "noopener,noreferrer"));
              }
              return;
            } catch {
              // Fall through to window.open
            }
          }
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

export function openUrl(url) {
  if (!url) return;
  openTab(url, { url });
}

/**
 * Open one or more URLs reliably. Uses extension tabs.create when available
 * so multi-tab OSINT lookups aren't suppressed by popup blockers.
 */
export function openUrls(urls) {
  if (!Array.isArray(urls)) return;
  urls.forEach((url, index) => {
    if (!url) return;
    openTab(url, { url, active: index === 0 });
  });
}
