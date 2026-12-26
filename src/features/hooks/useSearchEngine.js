import { createSignal } from "solid-js";
import { SEARCH_ENGINES, ENGINE_KEYS } from "../utils/searchEngines";
import { readStorage, writeStorage } from "../utils/storage";

// Precomputed static array of all engines to avoid recreating arrays on every render
const ALL_ENGINES = ENGINE_KEYS.map((key) => ({
  key,
  ...SEARCH_ENGINES[key],
}));

const getInitialEngine = (defaultKey = "duckduckgo") => {
  const saved = readStorage("searchEngineKey");
  if (saved && SEARCH_ENGINES[saved]) return saved;
  return SEARCH_ENGINES[defaultKey] ? defaultKey : "duckduckgo";
};

// Shared module-level signal so SearchBar and SettingsModal stay in sync immediately
const [sharedEngineKey, setSharedEngineKey] = createSignal(getInitialEngine());

const setEngineKey = (next) => {
  const key = SEARCH_ENGINES[next] ? next : "duckduckgo";
  setSharedEngineKey(key);
  writeStorage("searchEngineKey", key);
};

export default function useSearchEngine() {
  return {
    engineKey: sharedEngineKey,
    setEngineKey,
    engine: () => SEARCH_ENGINES[sharedEngineKey()] || SEARCH_ENGINES.duckduckgo,
    allEngines: () => ALL_ENGINES,
  };
}
