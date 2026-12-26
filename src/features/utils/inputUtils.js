import { COMMAND_PREFIXES } from "../config/commands";

const PROTOCOL_REGEX = /^(?:(?:https?|ftp|ws|wss):\/\/|mailto:|tel:)/i;
const IPV4_CAPTURE_REGEX = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const IPV4_HOST_REGEX = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?(\/.*)?$/;
const DOMAIN_REGEX =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(:\d+)?(\/.*)?$/i;

export { COMMAND_PREFIXES };

export const isValidIPv4 = (value) => {
  const match = IPV4_CAPTURE_REGEX.exec(value);
  if (!match) return false;
  return match.slice(1).every((octet) => {
    const num = Number(octet);
    return num >= 0 && num <= 255 && String(num) === octet;
  });
};

export const isValidIPv4Subnet = (value) => {
  const parts = value.split("/");
  if (parts.length !== 2) return false;
  const [ip, mask] = parts;
  if (!isValidIPv4(ip) || !/^\d{1,2}$/.test(mask)) return false;
  const num = Number(mask);
  return num >= 0 && num <= 32 && String(num) === mask;
};

export const isCommandInput = (input) => {
  const value = input.trim().toLowerCase();
  if (!value) return false;

  const firstWord = value.split(/\s+/)[0];
  return COMMAND_PREFIXES.includes(firstWord);
};

export const isLikelyUrl = (input) => {
  const value = input.trim().toLowerCase();
  if (!value) return false;

  // Commands should be handled before URL detection
  if (isCommandInput(value)) return false;

  // Spaces usually indicate search text, not URLs
  if (value.includes(" ")) return false;

  // Supported protocols
  if (PROTOCOL_REGEX.test(value)) {
    return true;
  }

  // Localhost with optional port/path support
  if (/^localhost(:\d+)?(\/.*)?$/i.test(value)) return true;

  // Local/public IPv4 support with strict octet bounds
  const ipMatch = IPV4_HOST_REGEX.exec(value);
  if (ipMatch && isValidIPv4(ipMatch[1])) {
    return true;
  }

  // Domain + Subdomain support
  return DOMAIN_REGEX.test(value);
};

export const normalizeUrl = (input) => {
  const value = input.trim();
  if (!value) return "";

  if (PROTOCOL_REGEX.test(value)) {
    return value;
  }

  if (
    /^localhost(:\d+)?(\/.*)?$/i.test(value) ||
    (IPV4_HOST_REGEX.test(value) && isValidIPv4(IPV4_HOST_REGEX.exec(value)[1]))
  ) {
    return `http://${value}`;
  }

  return `https://${value}`;
};

export const normalizeUrlKey = (input) => {
  try {
    const parsed = new URL(normalizeUrl(input));
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const path = parsed.pathname.replace(/\/+$/, "");
    return `${host}${parsed.port ? `:${parsed.port}` : ""}${path}${parsed.search}${parsed.hash}`;
  } catch {
    return input.trim().toLowerCase();
  }
};
