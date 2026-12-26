// Single source of truth for all quick command prefixes, metadata, and URL builders

export const COMMAND_DEFINITIONS = [
  {
    id: "youtube",
    prefixes: ["yt"],
    badge: "YouTube",
    color: "#d8dee6",
    buildUrl: (query) =>
      query
        ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
        : "https://www.youtube.com",
  },
  {
    id: "wikipedia",
    prefixes: ["wiki"],
    badge: "Wikipedia",
    color: "#e2e7ee",
    buildUrl: (query) =>
      query
        ? `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`
        : "https://en.wikipedia.org",
  },
  {
    id: "maps",
    prefixes: ["map", "maps"],
    badge: "Google Maps",
    color: "#cfd6df",
    buildUrl: (query) =>
      query
        ? `https://www.google.com/maps/search/${encodeURIComponent(query)}`
        : "https://maps.google.com",
  },
  {
    id: "gmail",
    prefixes: ["gm", "mail"],
    badge: "Gmail Inbox",
    color: "#c8d0db",
    buildUrl: () => "https://mail.google.com/mail/u/0/#inbox",
  },
  {
    id: "github",
    prefixes: ["gh"],
    badge: "GitHub",
    color: "#e2e7ee",
    buildUrl: (query) =>
      query
        ? `https://github.com/search?q=${encodeURIComponent(query)}`
        : "https://github.com",
  },
  {
    id: "reddit",
    prefixes: ["r", "reddit"],
    badge: "Reddit",
    color: "#c4ccd7",
    buildUrl: (query) =>
      query
        ? `https://www.reddit.com/search/?q=${encodeURIComponent(query)}`
        : "https://www.reddit.com",
  },
  {
    id: "npm",
    prefixes: ["npm"],
    badge: "NPM Registry",
    color: "#bcc5d1",
    buildUrl: (query) =>
      query
        ? `https://www.npmjs.com/search?q=${encodeURIComponent(query)}`
        : "https://www.npmjs.com",
  },
  {
    id: "pypi",
    prefixes: ["pip", "pypi"],
    badge: "PyPI Packages",
    color: "#b4bdc9",
    buildUrl: (query) =>
      query
        ? `https://pypi.org/search/?q=${encodeURIComponent(query)}`
        : "https://pypi.org",
  },
  {
    id: "chatgpt",
    prefixes: ["ai", "gpt"],
    badge: "ChatGPT",
    color: "#d4dbe4",
    buildUrl: (query) =>
      query
        ? `https://chatgpt.com/?q=${encodeURIComponent(query)}`
        : "https://chatgpt.com",
  },
  {
    id: "docs",
    prefixes: ["doc", "docs"],
    badge: "Google Docs",
    color: "#cfd6df",
    buildUrl: () => "https://docs.google.com",
  },
  {
    id: "drive",
    prefixes: ["drive"],
    badge: "Google Drive",
    color: "#cfd6df",
    buildUrl: () => "https://drive.google.com",
  },
  {
    id: "calc",
    prefixes: ["calc"],
    badge: "Calculator",
    color: "#d8dee6",
    buildUrl: (query) =>
      `https://www.google.com/search?q=${encodeURIComponent(query || "calculator")}`,
  },
  {
    id: "notes",
    prefixes: ["notes"],
    badge: "Google Keep",
    color: "#c8d0db",
    buildUrl: () => "https://keep.google.com/",
  },
  {
    id: "todo",
    prefixes: ["todo"],
    badge: "Tasks / To-do",
    color: "#cfd6df",
    buildUrl: () => "https://calendar.google.com/calendar/u/0/r/tasks",
  },
];

export const COMMAND_MAP = Object.freeze(
  COMMAND_DEFINITIONS.reduce((acc, def) => {
    for (const prefix of def.prefixes) {
      acc[prefix] = def;
    }
    return acc;
  }, {})
);

export const COMMAND_PREFIXES = Object.freeze(Object.keys(COMMAND_MAP));
