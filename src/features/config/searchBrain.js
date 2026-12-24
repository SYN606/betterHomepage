import { SEARCH_ENGINES } from "../utils/searchEngines";
import {
  isLikelyUrl,
  normalizeUrl,
} from "../utils/inputUtils";

// Supported Instant Bang Shortcuts
export const BANG_MAP = {
  "!g": "google",
  "!d": "duckduckgo",
  "!b": "brave",
  "!bing": "bing",
  "!w": "wikipedia",
  "!wiki": "wikipedia",
  "!y": "youtube",
  "!yt": "youtube",
  "!gh": "github",
  "!r": "reddit",
  "!so": "stackoverflow",
  "!m": "maps",
  "!maps": "maps",
  "!gemini": "gemini",
  "!ai": "perplexity",
  "!p": "perplexity",
};

// Pattern Detectors
const isEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isUsername = (value) =>
  /^@[a-z0-9._-]{3,}$/i.test(value);

const isCVE = (value) =>
  /^cve-\d{4}-\d{4,}$/i.test(value);

const isIPv4 = (value) =>
  /^(\d{1,3}\.){3}\d{1,3}$/.test(value);

const isIPv4Subnet = (value) =>
  /^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/.test(value);

const isEthAddress = (value) =>
  /^0x[a-fA-F0-9]{40}$/.test(value);

const isBtcAddress = (value) =>
  /^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,39}$/.test(value);

const isNpmPackage = (value) =>
  /^@[a-z0-9-~][a-z0-9-._~]*\/[a-z0-9-._~]+$/i.test(value);

// 100% Pure Recursive-Descent Math Evaluator (Zero eval / Zero Function constructor for Firefox AMO Compliance)
function safeEvalMath(expr) {
  let pos = 0;
  const str = expr.replace(/\s+/g, "");

  function parseExpression() {
    let result = parseTerm();
    while (pos < str.length && (str[pos] === "+" || str[pos] === "-")) {
      const op = str[pos++];
      const nextTerm = parseTerm();
      result = op === "+" ? result + nextTerm : result - nextTerm;
    }
    return result;
  }

  function parseTerm() {
    let result = parsePower();
    while (pos < str.length && (str[pos] === "*" || str[pos] === "/" || str[pos] === "%")) {
      const op = str[pos++];
      const nextVal = parsePower();
      if (op === "*") result *= nextVal;
      else if (op === "/") result /= nextVal;
      else if (op === "%") result %= nextVal;
    }
    return result;
  }

  function parsePower() {
    let base = parseFactor();
    if (pos < str.length && str[pos] === "^") {
      pos++;
      const exponent = parsePower();
      base = Math.pow(base, exponent);
    }
    return base;
  }

  function parseFactor() {
    if (pos < str.length && str[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (pos < str.length && str[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (pos < str.length && str[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (pos < str.length && str[pos] === ")") pos++;
      return val;
    }

    const start = pos;
    while (pos < str.length && /[0-9.]/.test(str[pos])) {
      pos++;
    }
    if (start === pos) throw new Error("Invalid character");
    return parseFloat(str.slice(start, pos));
  }

  const res = parseExpression();
  if (pos !== str.length) throw new Error("Unexpected token");
  return res;
}

// Safe mathematical expression evaluator
export function evaluateMath(input) {
  if (!input) return null;
  const raw = input.replace(/^calc\s+/i, "").trim();
  if (!raw) return null;

  // Only permit numbers, arithmetic operators, parentheses, dot, and spaces
  if (!/^[\d\s+\-*/%^().]+$/.test(raw)) return null;
  // Must contain at least one operation operator
  if (!/[+\-*/%^]/.test(raw)) return null;
  // Ignore single signed numbers e.g. "-12"
  if (/^[+-]?\d+(\.\d+)?$/.test(raw)) return null;

  try {
    const evaluated = safeEvalMath(raw);
    if (typeof evaluated === "number" && !isNaN(evaluated) && isFinite(evaluated)) {
      const formatted = Number.isInteger(evaluated)
        ? evaluated.toString()
        : parseFloat(evaluated.toFixed(6)).toString();
      return { expr: raw, result: formatted, numeric: evaluated };
    }
  } catch {
    return null;
  }
  return null;
}

function parseCommand(input) {
  const trimmed = input.trim();
  const [command, ...rest] = trimmed.split(/\s+/);
  const query = rest.join(" ").trim();

  switch (command.toLowerCase()) {
    case "yt":
      return {
        type: "command",
        url: query
          ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
          : "https://www.youtube.com",
      };

    case "wiki":
      return {
        type: "command",
        url: query
          ? `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`
          : "https://en.wikipedia.org",
      };

    case "map":
    case "maps":
      return {
        type: "command",
        url: query
          ? `https://www.google.com/maps/search/${encodeURIComponent(query)}`
          : "https://maps.google.com",
      };

    case "gm":
    case "mail":
      return {
        type: "command",
        url: "https://mail.google.com/mail/u/0/#inbox",
      };

    case "gh":
      return {
        type: "command",
        url: query
          ? `https://github.com/search?q=${encodeURIComponent(query)}`
          : "https://github.com",
      };

    case "r":
    case "reddit":
      return {
        type: "command",
        url: query
          ? `https://www.reddit.com/search/?q=${encodeURIComponent(query)}`
          : "https://www.reddit.com",
      };

    case "npm":
      return {
        type: "command",
        url: query
          ? `https://www.npmjs.com/search?q=${encodeURIComponent(query)}`
          : "https://www.npmjs.com",
      };

    case "pip":
    case "pypi":
      return {
        type: "command",
        url: query
          ? `https://pypi.org/search/?q=${encodeURIComponent(query)}`
          : "https://pypi.org",
      };

    case "ai":
    case "gpt":
      return {
        type: "command",
        url: query
          ? `https://chatgpt.com/?q=${encodeURIComponent(query)}`
          : "https://chatgpt.com",
      };

    case "doc":
    case "docs":
      return {
        type: "command",
        url: "https://docs.google.com",
      };

    case "drive":
      return {
        type: "command",
        url: "https://drive.google.com",
      };

    case "calc": {
      const math = evaluateMath(query);
      return {
        type: "command",
        result: math?.result,
        url: `https://www.google.com/search?q=${encodeURIComponent(query || "calculator")}`,
      };
    }

    case "notes":
      return {
        type: "command",
        url: "https://keep.google.com/",
      };

    case "todo":
      return {
        type: "command",
        url: "https://calendar.google.com/calendar/u/0/r/tasks",
      };

    default:
      return null;
  }
}

// Live Intent Detector for real-time visual feedback in the UI
export function detectIntent(input) {
  const query = input.trim();
  if (!query) return null;

  const [firstWord, ...rest] = query.split(/\s+/);
  const lowerFirst = firstWord.toLowerCase();
  const searchPart = rest.join(" ").trim();

  // 1. Bang Shortcut (!g, !gh, !yt, etc.)
  if (BANG_MAP[lowerFirst]) {
    const targetKey = BANG_MAP[lowerFirst];
    const engine = SEARCH_ENGINES[targetKey] || SEARCH_ENGINES.google;
    return {
      type: "bang",
      badge: engine.name,
      label: searchPart ? `Search ${engine.name}` : `Switch to ${engine.name}`,
      color: engine.color,
      engineKey: targetKey,
    };
  }

  // 2. Math Calculation
  const math = evaluateMath(query);
  if (math) {
    return {
      type: "calc",
      badge: "Math",
      label: `= ${math.result}`,
      result: math.result,
      color: "#38bdf8",
    };
  }

  // 3. Quick Commands
  const commandResult = parseCommand(query);
  if (commandResult) {
    const meta = {
      yt: { badge: "YouTube", color: "#FF0000" },
      wiki: { badge: "Wikipedia", color: "#FFFFFF" },
      map: { badge: "Google Maps", color: "#34A853" },
      maps: { badge: "Google Maps", color: "#34A853" },
      gh: { badge: "GitHub", color: "#FFFFFF" },
      r: { badge: "Reddit", color: "#FF4500" },
      reddit: { badge: "Reddit", color: "#FF4500" },
      npm: { badge: "NPM Registry", color: "#CB3837" },
      pip: { badge: "PyPI Packages", color: "#3775A9" },
      pypi: { badge: "PyPI Packages", color: "#3775A9" },
      ai: { badge: "ChatGPT", color: "#10A37F" },
      gpt: { badge: "ChatGPT", color: "#10A37F" },
      gm: { badge: "Gmail Inbox", color: "#EA4335" },
      mail: { badge: "Gmail Inbox", color: "#EA4335" },
      doc: { badge: "Google Docs", color: "#4285F4" },
      docs: { badge: "Google Docs", color: "#4285F4" },
      drive: { badge: "Google Drive", color: "#4285F4" },
      calc: { badge: "Calculator", color: "#38bdf8" },
      notes: { badge: "Google Keep", color: "#FBBC04" },
      todo: { badge: "Tasks / To-do", color: "#4285F4" },
    }[lowerFirst] || { badge: "Command", color: "#38bdf8" };

    return {
      type: "command",
      badge: meta.badge,
      label: searchPart ? `${meta.badge}: "${searchPart}"` : `Open ${meta.badge}`,
      color: meta.color,
    };
  }

  // 4. IP OSINT
  if (isIPv4(query)) {
    return {
      type: "ip",
      badge: "IP OSINT",
      label: `Analyze IP ${query}`,
      color: "#38bdf8",
    };
  }

  // 5. Subnet CIDR
  if (isIPv4Subnet(query)) {
    return {
      type: "subnet",
      badge: "Subnet CIDR",
      label: `Subnet ${query} (BGP/Shodan)`,
      color: "#38bdf8",
    };
  }

  // 6. Direct URL
  if (isLikelyUrl(query)) {
    return {
      type: "url",
      badge: "Direct URL",
      label: `Open ${query}`,
      color: "#10b981",
    };
  }

  // 7. CVE Intelligence
  if (isCVE(query)) {
    return {
      type: "cve",
      badge: "CVE Security",
      label: `CVE Lookup: ${query.toUpperCase()}`,
      color: "#f59e0b",
    };
  }

  // 8. Email Check
  if (isEmail(query)) {
    return {
      type: "email",
      badge: "Email Intel",
      label: `Public Footprint: ${query}`,
      color: "#a855f7",
    };
  }

  // 9. Scoped NPM
  if (isNpmPackage(query)) {
    return {
      type: "npm",
      badge: "NPM Package",
      label: `View ${query}`,
      color: "#CB3837",
    };
  }

  return null;
}

export function analyzeInput(input, engineKey = "duckduckgo") {
  const query = input.trim();

  if (!query) return null;

  /* 0. Instant Bang Shortcuts (!g, !d, !gh, !yt, etc.) */
  const [firstWord, ...rest] = query.split(/\s+/);
  const lowerFirst = firstWord.toLowerCase();
  if (BANG_MAP[lowerFirst]) {
    const targetKey = BANG_MAP[lowerFirst];
    const engine = SEARCH_ENGINES[targetKey] || SEARCH_ENGINES.google;
    const searchPart = rest.join(" ").trim();
    return {
      type: "bang",
      url: searchPart ? engine.url + encodeURIComponent(searchPart) : engine.url.split("?")[0],
    };
  }

  /* 1. Quick Commands (yt, wiki, gh, r, npm, ai, etc.) */
  const commandResult = parseCommand(query);
  if (commandResult) return commandResult;

  /* 2. Direct Math Expression Evaluation (e.g. 500 * 1.18 or 2^8) */
  const math = evaluateMath(query);
  if (math) {
    return {
      type: "calc",
      result: math.result,
      url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
    };
  }

  /* 3. Scoped NPM Packages (@babel/core, @types/react) */
  if (isNpmPackage(query)) {
    return {
      type: "npm",
      url: `https://www.npmjs.com/package/${query}`,
    };
  }

  /* 4. IPv4 Single IP OSINT (VirusTotal, AbuseIPDB, Shodan) */
  if (isIPv4(query)) {
    return {
      type: "ip",
      urls: [
        `https://www.virustotal.com/gui/ip-address/${query}`,
        `https://www.abuseipdb.com/check/${query}`,
        `https://shodan.io/host/${query}`,
      ],
    };
  }

  /* 5. IPv4 Subnet Range Lookups */
  if (isIPv4Subnet(query)) {
    return {
      type: "subnet",
      urls: [
        `https://bgp.he.net/net/${query}`,
        `https://shodan.io/search?query=net:${query}`,
      ],
    };
  }

  /* 6. Direct Web URLs */
  if (isLikelyUrl(query)) {
    return {
      type: "url",
      url: normalizeUrl(query),
    };
  }

  /* 7. Crypto Blockchain Lookups */
  if (isEthAddress(query)) {
    return {
      type: "eth",
      url: `https://etherscan.io/address/${query}`,
    };
  }

  if (isBtcAddress(query)) {
    return {
      type: "btc",
      url: `https://www.blockchain.com/explorer/addresses/btc/${query}`,
    };
  }

  /* 8. CVE Vulnerability Intelligence */
  if (isCVE(query)) {
    const cve = query.toUpperCase();

    return {
      type: "cve",
      urls: [
        `https://nvd.nist.gov/vuln/detail/${cve}`,
        `https://cve.mitre.org/cgi-bin/cvename.cgi?name=${cve}`,
        `https://www.exploit-db.com/search?cve=${cve}`,
      ],
    };
  }

  /* 9. Email OSINT & Data Breach Checks */
  if (isEmail(query)) {
    return {
      type: "email",
      urls: [
        `https://github.com/search?q=${encodeURIComponent(`"${query}"`)}`,
        `https://www.google.com/search?q=${encodeURIComponent(`"${query}"`)}`,
        `https://haveibeenpwned.com/`,
      ],
    };
  }

  /* 10. Username Social Footprint Lookups */
  if (isUsername(query)) {
    const username = query.slice(1);

    return {
      type: "username",
      urls: [
        `https://github.com/${username}`,
        `https://x.com/${username}`,
        `https://www.reddit.com/user/${username}`,
      ],
    };
  }

  /* 11. Default Search Engine Query */
  const engine = SEARCH_ENGINES[engineKey] || SEARCH_ENGINES["duckduckgo"];
  return {
    type: "search",
    url: engine.url + encodeURIComponent(query),
  };
}
