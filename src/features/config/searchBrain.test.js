import { afterEach, describe, expect, test } from "bun:test";
import {
  analyzeInput,
  BANG_MAP,
  detectIntent,
  evaluateMath,
} from "./searchBrain";
import {
  isLikelyUrl,
  isValidIPv4,
  isValidIPv4Subnet,
  normalizeUrl,
  normalizeUrlKey,
} from "../utils/inputUtils";
import { COMMAND_PREFIXES } from "./commands";
import { SEARCH_ENGINES } from "../utils/searchEngines";
import { getClockDisplayParts, getTimePartsInTimezone } from "../utils/clock";
import {
  readJsonStorage,
  readStorage,
  removeStorage,
  writeJsonStorage,
  writeStorage,
} from "../utils/storage";
import { getExtensionUrl, openUrl, openUrls } from "../utils/browserApi";
import {
  DEFAULT_STORE_ID,
  setActiveCookieStoreId,
} from "../utils/containerState";
import { formatDuration, summarizeUsage } from "../utils/usageStore";
import useSearchEngine from "../hooks/useSearchEngine";

describe("evaluateMath", () => {
  test("evaluates basic arithmetic and precedence", () => {
    expect(evaluateMath("2 + 3 * 4")?.result).toBe("14");
    expect(evaluateMath("(2 + 3) * 4")?.result).toBe("20");
    expect(evaluateMath("calc 22 * 7")?.result).toBe("154");
    expect(evaluateMath("-2^2")?.result).toBe("-4");
    expect(evaluateMath("(-2)^2")?.result).toBe("4");
    expect(evaluateMath("2^-3")?.result).toBe("0.125");
    expect(evaluateMath("2^3^2")?.result).toBe("512");
  });

  test("rejects malformed expressions and single numbers", () => {
    expect(evaluateMath("(2 + 3")).toBeNull();
    expect(evaluateMath("1.2.3 + 1")).toBeNull();
    expect(evaluateMath("-12")).toBeNull();
    expect(evaluateMath("2^10000")).toBeNull();
    expect(evaluateMath("alert(1)")).toBeNull();
  });
});

describe("IP and URL validation", () => {
  test("validates IPv4 octet bounds and CIDR ranges", () => {
    expect(isValidIPv4("1.1.1.1")).toBe(true);
    expect(isValidIPv4("192.168.0.255")).toBe(true);
    expect(isValidIPv4("999.999.999.999")).toBe(false);
    expect(isValidIPv4("01.2.3.4")).toBe(false);

    expect(isValidIPv4Subnet("10.0.0.0/8")).toBe(true);
    expect(isValidIPv4Subnet("192.168.1.0/24")).toBe(true);
    expect(isValidIPv4Subnet("192.168.1.0/33")).toBe(false);
    expect(isValidIPv4Subnet("999.1.1.1/24")).toBe(false);
  });

  test("detects and normalizes URLs safely", () => {
    expect(isLikelyUrl("github.com")).toBe(true);
    expect(isLikelyUrl("localhost:5173/app")).toBe(true);
    expect(isLikelyUrl("192.168.1.1:8080")).toBe(true);
    expect(isLikelyUrl("999.999.999.999")).toBe(false);
    expect(isLikelyUrl("not a url")).toBe(false);
    expect(isLikelyUrl("gh react")).toBe(false);

    expect(normalizeUrl("localhost:3000")).toBe("http://localhost:3000");
    expect(normalizeUrl("example.com")).toBe("https://example.com");
    expect(normalizeUrlKey("https://www.GitHub.com/")).toBe("github.com");
    expect(normalizeUrlKey("https://github.com")).toBe("github.com");
  });
});

describe("BANG_MAP and commands single source of truth", () => {
  test("derives bang aliases from SEARCH_ENGINES", () => {
    expect(BANG_MAP["!g"]).toBe("google");
    expect(BANG_MAP["!yt"]).toBe("youtube");
    expect(BANG_MAP["!wiki"]).toBe("wikipedia");
    expect(BANG_MAP["!ai"]).toBe("perplexity");
    expect(SEARCH_ENGINES.reddit.category).toBe("community");
  });

  test("exports consistent command prefixes", () => {
    expect(COMMAND_PREFIXES).toContain("yt");
    expect(COMMAND_PREFIXES).toContain("gh");
    expect(COMMAND_PREFIXES).toContain("calc");
  });
});

describe("detectIntent and analyzeInput", () => {
  test("empty bangs open engine homepage instead of search endpoint", () => {
    expect(analyzeInput("!yt")?.url).toBe("https://www.youtube.com");
    expect(analyzeInput("!w")?.url).toBe("https://en.wikipedia.org");
  });

  test("detects live intents consistently with analyzeInput", () => {
    expect(detectIntent("1.1.1.1")?.type).toBe("ip");
    expect(analyzeInput("1.1.1.1")?.urls?.length).toBe(3);
    expect(detectIntent("999.999.999.999")).toBeNull();

    expect(detectIntent("0x742d35Cc6634C0532925a3b844Bc454e4438f44e")?.type).toBe("eth");
    expect(detectIntent("@torvalds")?.type).toBe("username");
    expect(detectIntent("@babel/core")?.type).toBe("npm");
    expect(detectIntent("CVE-2024-3094")?.type).toBe("cve");
    expect(detectIntent("test@example.com")?.type).toBe("email");
    expect(detectIntent("!gh solid")?.type).toBe("bang");
    expect(detectIntent("10 * 5")?.result).toBe("50");

    // calc prefix consistency between detectIntent and analyzeInput
    expect(detectIntent("calc 2 + 3")?.type).toBe("calc");
    expect(detectIntent("calc 2 + 3")?.result).toBe("5");
    expect(analyzeInput("calc 2 + 3")).toEqual({
      type: "calc",
      result: "5",
      url: "https://www.google.com/search?q=2%20%2B%203",
    });

    // BTC Legacy, SegWit (bc1q), and Taproot (bc1p, 62 chars)
    const taproot = "bc1p5d7rjq7g6rdk2yhzks9smlaqtedr4dekq08ge8ztwac72sfr9rusxg3297";
    const segwit = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4";
    expect(detectIntent(taproot)?.type).toBe("btc");
    expect(analyzeInput(taproot)?.url).toBe(
      `https://www.blockchain.com/explorer/addresses/btc/${taproot}`
    );
    expect(detectIntent(segwit)?.type).toBe("btc");
  });
});

describe("getTimePartsInTimezone", () => {
  test("converts UTC timestamp to target IANA timezone accurately", () => {
    const fixed = new Date("2026-06-15T12:00:00Z");
    expect(getTimePartsInTimezone(fixed, "UTC")).toEqual({
      hour: 12,
      minute: 0,
      second: 0,
      dateKey: "2026-06-15",
    });
    expect(getTimePartsInTimezone(fixed, "Asia/Kolkata")).toEqual({
      hour: 17,
      minute: 30,
      second: 0,
      dateKey: "2026-06-15",
    });
  });

  test("falls back safely on invalid timezone", () => {
    const fixed = new Date("2026-06-15T12:00:00Z");
    const result = getTimePartsInTimezone(fixed, "Invalid/Zone");
    expect(result.hour).toBe(fixed.getHours());
    expect(result.minute).toBe(fixed.getMinutes());
  });

  test("formats 12h and 24h display parts with AM/PM and date", () => {
    const midnight = new Date("2026-06-15T00:05:09Z");
    const h12 = getClockDisplayParts(midnight, "UTC", "12h");
    expect(h12.hours).toBe("12");
    expect(h12.minutes).toBe("05");
    expect(h12.seconds).toBe("09");
    expect(h12.period).toBe("AM");
    expect(h12.dateLabel).toContain("June");
    expect(h12.dateLabel).toContain("2026");

    const h24 = getClockDisplayParts(new Date("2026-06-15T17:30:00Z"), "UTC", "24h");
    expect(h24.hours).toBe("17");
    expect(h24.minutes).toBe("30");
    expect(h24.period).toBe("");
  });
});

describe("storage utilities", () => {
  const origLocalStorage = globalThis.localStorage;

  afterEach(() => {
    globalThis.localStorage = origLocalStorage;
  });

  test("reads, writes, removes, and parses JSON safely", () => {
    const store = new Map();
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };

    expect(readStorage("missing", "fallback")).toBe("fallback");
    expect(writeStorage("key", "value")).toBe(true);
    expect(readStorage("key")).toBe("value");
    expect(removeStorage("key")).toBe(true);
    expect(readStorage("key", null)).toBeNull();

    expect(writeJsonStorage("obj", { a: 1 })).toBe(true);
    expect(readJsonStorage("obj")).toEqual({ a: 1 });

    store.set("bad", "{invalid");
    expect(readJsonStorage("bad", { ok: false })).toEqual({ ok: false });
  });
});

describe("browserApi utilities", () => {
  const origBrowser = globalThis.browser;
  const origWindow = globalThis.window;

  afterEach(() => {
    globalThis.browser = origBrowser;
    globalThis.window = origWindow;
    setActiveCookieStoreId(DEFAULT_STORE_ID);
  });

  test("uses extension tabs.create when available and falls back to window.open", () => {
    const created = [];
    globalThis.browser = {
      runtime: { getURL: (p) => `moz-extension://id/${p}` },
      tabs: { create: (opts) => created.push(opts) },
    };

    expect(getExtensionUrl("index.html")).toBe("moz-extension://id/index.html");
    openUrl("https://example.com");
    setActiveCookieStoreId("firefox-container-2");
    openUrls(["https://a.com", "https://b.com"]);
    expect(created).toEqual([
      { url: "https://example.com" },
      { url: "https://a.com", active: true, cookieStoreId: "firefox-container-2" },
      { url: "https://b.com", active: false, cookieStoreId: "firefox-container-2" },
    ]);

    const opened = [];
    globalThis.browser = undefined;
    globalThis.window = {
      location: { origin: "http://localhost:5173" },
      open: (...args) => opened.push(args),
    };
    expect(getExtensionUrl("index.html")).toBe("http://localhost:5173/index.html");
    openUrl("https://fallback.com");
    expect(opened).toEqual([["https://fallback.com", "_blank", "noopener,noreferrer"]]);
  });
});

describe("useSearchEngine", () => {
  test("switches engines and falls back on invalid keys", () => {
    const { engineKey, setEngineKey, engine, allEngines } = useSearchEngine();
    expect(allEngines().length).toBeGreaterThan(0);

    setEngineKey("github");
    expect(engineKey()).toBe("github");
    expect(engine().name).toBe("GitHub");

    setEngineKey("nonexistent");
    expect(engineKey()).toBe("duckduckgo");
  });
});

describe("usageStore utilities", () => {
  test("formats durations cleanly", () => {
    expect(formatDuration(45)).toBe("45s");
    expect(formatDuration(125)).toBe("2m");
    expect(formatDuration(3600)).toBe("1h");
    expect(formatDuration(5040)).toBe("1h 24m");
  });

  test("summarizes today and 7-day totals while excluding ignored domains", () => {
    const fixed = new Date("2026-06-15T12:00:00");
    const stats = {
      "2026-06-15": {
        "github.com": 1800,
        "youtube.com": 600,
        "spam.example": 900,
      },
      "2026-06-14": {
        "github.com": 1200,
      },
    };

    const summary = summarizeUsage(stats, {
      days: 7,
      ignored: ["spam.example"],
      now: fixed,
    });

    expect(summary.todayTotal).toBe(2400);
    expect(summary.weekTotal).toBe(3600);
    expect(summary.todaySites).toEqual([
      { domain: "github.com", seconds: 1800, share: 75, barWidth: 100 },
      { domain: "youtube.com", seconds: 600, share: 25, barWidth: 33 },
    ]);
    expect(summary.dailyTotals.length).toBe(7);
    expect(summary.dailyTotals[6].isToday).toBe(true);
  });
});
