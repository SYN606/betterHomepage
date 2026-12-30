// Config & Definitions
export { DORK_CATEGORIES } from "./config/dorks";
export { COMMAND_DEFINITIONS, COMMAND_MAP } from "./config/commands";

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
  isValidIPv4,
  isValidIPv4Subnet,
  normalizeUrl,
  normalizeUrlKey,
} from "./utils/inputUtils";

export {
  SEARCH_ENGINES,
  ENGINE_KEYS,
} from "./utils/searchEngines";

// Shared Platform Utilities
export {
  readStorage,
  writeStorage,
  removeStorage,
  readJsonStorage,
  writeJsonStorage,
} from "./utils/storage";

export {
  subscribeClock,
  getLocalDateKey,
  getTimePartsInTimezone,
  getClockDisplayParts,
} from "./utils/clock";
export { getExtensionUrl, openUrl, openUrls } from "./utils/browserApi";
export {
  DEFAULT_STORE_ID,
  containers,
  containersAvailable,
  activeCookieStoreId,
  setActiveCookieStoreId,
  activeContainer,
  initContainers,
} from "./utils/containerState";
export {
  formatDuration,
  summarizeUsage,
  loadUsageData,
  ignoreUsageDomain,
  unignoreUsageDomain,
  clearUsageHistory,
} from "./utils/usageStore";
export {
  compressWallpaperFile,
  saveWallpaperData,
  loadWallpaperData,
  clearWallpaperData,
} from "./utils/wallpaperStore";

// Theme & Background State
export {
  activeTheme,
  setActiveTheme,
  heroName,
  setHeroName,
  clockHourFormat,
  setClockHourFormat,
  showSeconds,
  setShowSeconds,
  bgMode,
  setBgMode,
  breathingEnabled,
  setBreathingEnabled,
  watermarkStyle,
  setWatermarkStyle,
  watermarkText,
  setWatermarkText,
  selectedTimezone,
  setSelectedTimezone,
  analogClockEnabled,
  setAnalogClockEnabled,
  backgroundUrl,
  setBackgroundUrl,
  wallpaperError,
  setWallpaperError,
  wallpaperLoading,
  hydrateUploadedWallpaper,
  fetchRandomWallpaper,
} from "./utils/themeState";

// Custom Hooks
export { default as useSearchEngine } from "./hooks/useSearchEngine";
export { default as usePresence } from "./hooks/usePresence";
