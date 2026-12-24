import { createEffect, createSignal } from "solid-js";
import { SEARCH_ENGINES, ENGINE_KEYS } from "../utils/searchEngines";

// Precomputed static array of all engines to avoid recreating arrays on every render
const ALL_ENGINES = ENGINE_KEYS.map((key) => ({
  key,
  ...SEARCH_ENGINES[key],
}));

export default function useSearchEngine(defaultKey = "duckduckgo") {
  const getInitialEngine = () => {
    try {
      if (typeof localStorage !== "undefined") {
        const saved = localStorage.getItem("searchEngineKey");
        if (saved && SEARCH_ENGINES[saved]) return saved;
      }
    } catch {
      // Storage access safety
    }
    return SEARCH_ENGINES[defaultKey] ? defaultKey : "duckduckgo";
  };

  const [engineKey, setEngineKey] = createSignal(getInitialEngine());

  // Persist engine selection
  createEffect(() => {
    const key = engineKey();
    try {
      localStorage.setItem("searchEngineKey", key);
    } catch {
      // Storage access safety
    }
  });

  return {
    engineKey,
    setEngineKey,
    engine: () => SEARCH_ENGINES[engineKey()] || SEARCH_ENGINES["duckduckgo"],
    allEngines: () => ALL_ENGINES,
  };
}
