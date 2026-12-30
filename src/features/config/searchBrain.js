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
  /^(?:[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[a-zA-Z0-9]{39,59})$/.test(value);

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

// Shared classification pipeline so live UI intent and submission stay in sync
function classifyInput(input) {
  const query = input.trim();
  if (!query) return null;

  const [firstWord, ...rest] = query.split(/\s+/);
  const lowerFirst = firstWord.toLowerCase();
  const searchPart = rest.join(" ").trim();

  // 1. Bang Shortcut (!g, !gh, !yt, etc.)
  if (BANG_MAP[lowerFirst]) {
    const engineKey = BANG_MAP[lowerFirst];
    const engine = SEARCH_ENGINES[engineKey] || SEARCH_ENGINES.google;
    return { kind: "bang", engineKey, engine, query: searchPart };
  }

  // 2. Math Calculation (handles both raw expressions and "calc ...")
  const math = evaluateMath(query);
  if (math) {
    return { kind: "calc", expr: math.expr, result: math.result };
  }

  // 3. Quick Commands
  const commandResult = parseCommand(query);
  if (commandResult) {
    return { kind: "command", ...commandResult };
  }

  // 4. Scoped NPM (check before @username)
  if (isNpmPackage(query)) return { kind: "npm", query };

  // 5. IPv4 & Subnet CIDR
  if (isValidIPv4(query)) return { kind: "ip", query };
  if (isValidIPv4Subnet(query)) return { kind: "subnet", query };

  // 6. Direct URL
  if (isLikelyUrl(query)) return { kind: "url", query };

  // 7. Crypto Addresses
  if (isEthAddress(query)) return { kind: "eth", query };
  if (isBtcAddress(query)) return { kind: "btc", query };

  // 8. CVE Intelligence
  if (isCVE(query)) return { kind: "cve", query, cve: query.toUpperCase() };

  // 9. Email & Username OSINT
  if (isEmail(query)) return { kind: "email", query };
  if (isUsername(query)) return { kind: "username", query, username: query.slice(1) };

  return { kind: "search", query };
}

// Live Intent Detector for real-time visual feedback in the UI
export function detectIntent(input) {
  const match = classifyInput(input);
  if (!match || match.kind === "search") return null;

  switch (match.kind) {
    case "bang":
      return {
        type: "bang",
        badge: match.engine.name,
        label: match.query ? `Search ${match.engine.name}` : `Open ${match.engine.name}`,
        color: match.engine.color,
        engineKey: match.engineKey,
      };
    case "calc":
      return {
        type: "calc",
        badge: "Math",
        label: `= ${match.result}`,
        result: match.result,
        color: "#d8dee6",
      };
    case "command":
      return {
        type: "command",
        badge: match.command.badge,
        label: match.query
          ? `${match.command.badge}: "${match.query}"`
          : `Open ${match.command.badge}`,
        color: match.command.color,
      };
    case "npm":
      return {
        type: "npm",
        badge: "NPM Package",
        label: `View ${match.query}`,
        color: "#c4ccd7",
      };
    case "ip":
      return {
        type: "ip",
        badge: "IP OSINT",
        label: `3 tabs for ${match.query}`,
        color: "#d0d6df",
      };
    case "subnet":
      return {
        type: "subnet",
        badge: "Subnet CIDR",
        label: `BGP + Shodan for ${match.query}`,
        color: "#c8d0db",
      };
    case "url":
      return {
        type: "url",
        badge: "Direct URL",
        label: `Open ${match.query}`,
        color: "#e2e7ee",
      };
    case "eth":
      return {
        type: "eth",
        badge: "ETH Address",
        label: "Inspect on Etherscan",
        color: "#cfd6df",
      };
    case "btc":
      return {
        type: "btc",
        badge: "BTC Address",
        label: "Inspect on Blockchain",
        color: "#cbd3de",
      };
    case "cve":
      return {
        type: "cve",
        badge: "CVE Security",
        label: `3 tabs for ${match.cve}`,
        color: "#d8dee6",
      };
    case "email":
      return {
        type: "email",
        badge: "Email Intel",
        label: `3 tabs for ${match.query}`,
        color: "#c4ccd7",
      };
    case "username":
      return {
        type: "username",
        badge: "Username",
        label: `3 profiles for ${match.query}`,
        color: "#d0d6df",
      };
    default:
      return null;
  }
}

export function analyzeInput(input, engineKey = "duckduckgo") {
  const match = classifyInput(input);
  if (!match) return null;

  switch (match.kind) {
    case "bang":
      return {
        type: "bang",
        url: match.query
          ? match.engine.url + encodeURIComponent(match.query)
          : match.engine.homeUrl || match.engine.url.split("?")[0],
      };
    case "calc":
      return {
        type: "calc",
        result: match.result,
        url: `https://www.google.com/search?q=${encodeURIComponent(match.expr)}`,
      };
    case "command":
      return {
        type: "command",
        result: match.result,
        url: match.url,
      };
    case "npm":
      return {
        type: "npm",
        url: `https://www.npmjs.com/package/${match.query}`,
      };
    case "ip":
      return {
        type: "ip",
        urls: [
          `https://www.virustotal.com/gui/ip-address/${match.query}`,
          `https://www.abuseipdb.com/check/${match.query}`,
          `https://shodan.io/host/${match.query}`,
        ],
      };
    case "subnet":
      return {
        type: "subnet",
        urls: [
          `https://bgp.he.net/net/${match.query}`,
          `https://shodan.io/search?query=net:${match.query}`,
        ],
      };
    case "url":
      return {
        type: "url",
        url: normalizeUrl(match.query),
      };
    case "eth":
      return {
        type: "eth",
        url: `https://etherscan.io/address/${match.query}`,
      };
    case "btc":
      return {
        type: "btc",
        url: `https://www.blockchain.com/explorer/addresses/btc/${match.query}`,
      };
    case "cve":
      return {
        type: "cve",
        urls: [
          `https://nvd.nist.gov/vuln/detail/${match.cve}`,
          `https://cve.mitre.org/cgi-bin/cvename.cgi?name=${match.cve}`,
          `https://www.exploit-db.com/search?cve=${match.cve}`,
        ],
      };
    case "email":
      return {
        type: "email",
        urls: [
          `https://github.com/search?q=${encodeURIComponent(`"${match.query}"`)}`,
          `https://www.google.com/search?q=${encodeURIComponent(`"${match.query}"`)}`,
          "https://haveibeenpwned.com/",
        ],
      };
    case "username":
      return {
        type: "username",
        urls: [
          `https://github.com/${encodeURIComponent(match.username)}`,
          `https://x.com/${encodeURIComponent(match.username)}`,
          `https://www.reddit.com/user/${encodeURIComponent(match.username)}`,
        ],
      };
    default: {
      const engine = SEARCH_ENGINES[engineKey] || SEARCH_ENGINES.duckduckgo;
      return {
        type: "search",
        url: engine.url + encodeURIComponent(match.query),
      };
    }
  }
}
