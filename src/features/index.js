// Config & Definitions
export { DORK_CATEGORIES } from "./config/dorks";

// Search Logic & Intelligence
export {
  analyzeInput,
  detectIntent,
  evaluateMath,
  BANG_MAP,
} from "./config/searchBrain";

// Input & Parsing Utilities
export {
  COMMAND_PREFIXES,
  isCommandInput,
  isLikelyUrl,
  normalizeUrl,
} from "./utils/inputUtils";

export {
  SEARCH_ENGINES,
  ENGINE_KEYS,
} from "./utils/searchEngines";

// Theme & Background State
export {
  activeTheme,
  setActiveTheme,
  bgMode,
  setBgMode,
  breathingEnabled,
  setBreathingEnabled,
  watermarkStyle,
  setWatermarkStyle,
  analogClockEnabled,
  setAnalogClockEnabled,
  backgroundUrl,
  setBackgroundUrl,
  fetchRandomWallpaper,
} from "./utils/themeState";

// Custom Hooks
export { default as useSearchEngine } from "./hooks/useSearchEngine";