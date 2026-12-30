import { createSignal } from "solid-js";

const DEFAULT_STORE_ID = "firefox-default";

function getExtensionApi() {
  if (typeof globalThis === "undefined") return null;
  return globalThis.browser || globalThis.chrome || null;
}

const [containers, setContainers] = createSignal([]);
const [containersAvailable, setContainersAvailable] = createSignal(false);
const [activeCookieStoreId, setActiveCookieStoreIdSignal] = createSignal(DEFAULT_STORE_ID);

let initialized = false;

export function activeContainer() {
  const id = activeCookieStoreId();
  if (!id || id === DEFAULT_STORE_ID) return null;
  return containers().find((c) => c.cookieStoreId === id) || null;
}

export function setActiveCookieStoreId(cookieStoreId) {
  setActiveCookieStoreIdSignal(cookieStoreId || DEFAULT_STORE_ID);
}

async function refreshContainers() {
  const api = getExtensionApi();
  if (!api?.contextualIdentities?.query) {
    setContainers([]);
    setContainersAvailable(false);
    return;
  }

  try {
    const list = await api.contextualIdentities.query({});
    const normalized = Array.isArray(list) ? list : [];
    setContainers(normalized);
    setContainersAvailable(true);

    // Reset if the currently selected container was removed
    const current = activeCookieStoreId();
    if (
      current !== DEFAULT_STORE_ID &&
      !normalized.some((item) => item.cookieStoreId === current)
    ) {
      setActiveCookieStoreIdSignal(DEFAULT_STORE_ID);
    }
  } catch {
    setContainers([]);
    setContainersAvailable(false);
  }
}

export async function initContainers() {
  if (initialized) return;
  initialized = true;

  const api = getExtensionApi();
  if (!api?.contextualIdentities?.query) {
    setContainersAvailable(false);
    return;
  }

  await refreshContainers();

  // Inherit the container of the current new tab if opened inside one
  if (api?.tabs?.getCurrent) {
    try {
      const currentTab = await api.tabs.getCurrent();
      const tabStoreId = currentTab?.cookieStoreId;
      if (tabStoreId && tabStoreId !== DEFAULT_STORE_ID) {
        setActiveCookieStoreIdSignal(tabStoreId);
      }
    } catch {
      // Ignore if getCurrent is unavailable
    }
  }

  const onChanged = () => {
    refreshContainers();
  };

  api.contextualIdentities.onCreated?.addListener?.(onChanged);
  api.contextualIdentities.onRemoved?.addListener?.(onChanged);
  api.contextualIdentities.onUpdated?.addListener?.(onChanged);
}

export {
  DEFAULT_STORE_ID,
  containers,
  containersAvailable,
  activeCookieStoreId,
};
