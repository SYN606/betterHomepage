import { SEARCH_ENGINES, BANG_MAP } from "../utils/searchEngines";
import { COMMAND_MAP } from "./commands";
import {
  isLikelyUrl,
  isValidIPv4,
  isValidIPv4Subnet,
  normalizeUrl,
} from "../utils/inputUtils";

export { BANG_MAP };

// Pattern Detectors
const isEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isUsername = (value) =>
  /^@[a-z0-9._-]{3,}$/i.test(value);

const isCVE = (value) =>
  /^cve-\d{4}-\d{4,}$/i.test(value);

const isEthAddress = (value) =>
  /^0x[a-fA-F0-9]{40}$/.test(value);

const isBtcAddress = (value) =>
  /^(1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,39}$/.test(value);

const isNpmPackage = (value) =>
  /^@[a-z0-9-~][a-z0-9-._~]*\/[a-z0-9-._~]+$/i.test(value);

// Pure Recursive-Descent Math Evaluator (Zero eval / Zero Function constructor for AMO compliance)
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
    let result = parseUnary();
    while (pos < str.length && (str[pos] === "*" || str[pos] === "/" || str[pos] === "%")) {
      const op = str[pos++];
      const nextVal = parseUnary();
      if (op === "*") result *= nextVal;
      else if (op === "/") result /= nextVal;
      else if (op === "%") result %= nextVal;
    }
    return result;
  }

  // Standard mathematical precedence: -2^2 === -(2^2) === -4, while 2^-3 === 0.125
  function parseUnary() {
    if (pos < str.length && str[pos] === "+") {
      pos++;
      return parseUnary();
    }
    if (pos < str.length && str[pos] === "-") {
      pos++;
      return -parseUnary();
    }
    return parsePower();
  }

  function parsePower() {
    let base = parsePrimary();
    if (pos < str.length && str[pos] === "^") {
      pos++;
      const exponent = parseUnary();
      base = Math.pow(base, exponent);
    }
    return base;
  }

  function parsePrimary() {
    if (pos < str.length && str[pos] === "(") {
      pos++;
      const val = parseExpression();
      if (str[pos] !== ")") {
        throw new Error("Unclosed parenthesis");
      }
      pos++;
      return val;
    }

    const start = pos;
    let dotCount = 0;
    while (pos < str.length && /[0-9.]/.test(str[pos])) {
      if (str[pos] === ".") dotCount++;
      if (dotCount > 1) throw new Error("Invalid number format");
      pos++;
    }
    if (start === pos) throw new Error("Invalid character");
    const slice = str.slice(start, pos);
    if (slice === ".") throw new Error("Invalid number");
    return parseFloat(slice);
  }

  const res = parseExpression();
  if (pos !== str.length) throw new Error("Unexpected token");
  return res;
}

export function evaluateMath(input) {
  if (!input) return null;
  const raw = input.replace(/^calc\s+/i, "").trim();
  if (!raw) return null;

  if (!/^[\d\s+\-*/%^().]+$/.test(raw)) return null;
  if (!/[+\-*/%^]/.test(raw)) return null;
  if (/^[+-]?\d+(\.\d+)?$/.test(raw)) return null;

  try {
    const evaluated = safeEvalMath(raw);
    if (typeof evaluated === "number" && !Number.isNaN(evaluated) && Number.isFinite(evaluated)) {
      const normalized = Object.is(evaluated, -0) ? 0 : evaluated;
      const formatted = Number.isInteger(normalized)
        ? normalized.toString()
        : parseFloat(normalized.toFixed(6)).toString();
      return { expr: raw, result: formatted, numeric: normalized };
    }
  } catch {
    return null;
  }
  return null;
}

function parseCommand(input) {
  const trimmed = input.trim();
  const [command, ...rest] = trimmed.split(/\s+/);
  const lower = command.toLowerCase();
  const def = COMMAND_MAP[lower];
  if (!def) return null;

  const query = rest.join(" ").trim();
  const result = {
    type: "command",
    command: def,
    query,
    url: def.buildUrl(query),
  };

  if (def.id === "calc") {
    const math = evaluateMath(query);
    if (math) result.result = math.result;
  }

  return result;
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
      label: searchPart ? `Search ${engine.name}` : `Open ${engine.name}`,
      color: engine.color,
      engineKey: targetKey,
    };
  }

  // 2. Math Calculation (handles both raw expressions and "calc ...")
  const math = evaluateMath(query);
  if (math) {
    return {
      type: "calc",
      badge: "Math",
      label: `= ${math.result}`,
      result: math.result,
      color: "#d8dee6",
    };
  }

  // 3. Quick Commands
  const commandResult = parseCommand(query);
  if (commandResult) {
    const { command, query: cmdQuery } = commandResult;
    return {
      type: "command",
      badge: command.badge,
      label: cmdQuery ? `${command.badge}: "${cmdQuery}"` : `Open ${command.badge}`,
      color: command.color,
    };
  }

  // 4. Scoped NPM (check before @username)
  if (isNpmPackage(query)) {
    return {
      type: "npm",
      badge: "NPM Package",
      label: `View ${query}`,
      color: "#c4ccd7",
    };
  }

  // 5. IP OSINT
  if (isValidIPv4(query)) {
    return {
      type: "ip",
      badge: "IP OSINT",
      label: `3 tabs for ${query}`,
      color: "#d0d6df",
    };
  }

  // 6. Subnet CIDR
  if (isValidIPv4Subnet(query)) {
    return {
      type: "subnet",
      badge: "Subnet CIDR",
      label: `BGP + Shodan for ${query}`,
      color: "#c8d0db",
    };
  }

  // 7. Direct URL
  if (isLikelyUrl(query)) {
    return {
      type: "url",
      badge: "Direct URL",
      label: `Open ${query}`,
      color: "#e2e7ee",
    };
  }

  // 8. Crypto Addresses
  if (isEthAddress(query)) {
    return {
      type: "eth",
      badge: "ETH Address",
      label: "Inspect on Etherscan",
      color: "#cfd6df",
    };
  }

  if (isBtcAddress(query)) {
    return {
      type: "btc",
      badge: "BTC Address",
      label: "Inspect on Blockchain",
      color: "#cbd3de",
    };
  }

  // 9. CVE Intelligence
  if (isCVE(query)) {
    return {
      type: "cve",
      badge: "CVE Security",
      label: `3 tabs for ${query.toUpperCase()}`,
      color: "#d8dee6",
    };
  }

  // 10. Email Check
  if (isEmail(query)) {
    return {
      type: "email",
      badge: "Email Intel",
      label: `3 tabs for ${query}`,
      color: "#c4ccd7",
    };
  }

  // 11. Username Social Footprint
  if (isUsername(query)) {
    return {
      type: "username",
      badge: "Username",
      label: `3 profiles for ${query}`,
      color: "#d0d6df",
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
      url: searchPart
        ? engine.url + encodeURIComponent(searchPart)
        : engine.homeUrl || engine.url.split("?")[0],
    };
  }

  /* 1. Quick Commands */
  const commandResult = parseCommand(query);
  if (commandResult) {
    return {
      type: "command",
      result: commandResult.result,
      url: commandResult.url,
    };
  }

  /* 2. Direct Math Expression Evaluation */
  const math = evaluateMath(query);
  if (math) {
    return {
      type: "calc",
      result: math.result,
      url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
    };
  }

  /* 3. Scoped NPM Packages */
  if (isNpmPackage(query)) {
    return {
      type: "npm",
      url: `https://www.npmjs.com/package/${query}`,
    };
  }

  /* 4. IPv4 Single IP OSINT */
  if (isValidIPv4(query)) {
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
  if (isValidIPv4Subnet(query)) {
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
        "https://haveibeenpwned.com/",
      ],
    };
  }

  /* 10. Username Social Footprint Lookups */
  if (isUsername(query)) {
    const username = query.slice(1);
    return {
      type: "username",
      urls: [
        `https://github.com/${encodeURIComponent(username)}`,
        `https://x.com/${encodeURIComponent(username)}`,
        `https://www.reddit.com/user/${encodeURIComponent(username)}`,
      ],
    };
  }

  /* 11. Default Search Engine Query */
  const engine = SEARCH_ENGINES[engineKey] || SEARCH_ENGINES.duckduckgo;
  return {
    type: "search",
    url: engine.url + encodeURIComponent(query),
  };
}
