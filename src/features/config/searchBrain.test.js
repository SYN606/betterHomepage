import { describe, expect, test } from "bun:test";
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
