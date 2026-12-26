export const SEARCH_ENGINES = {
  google: {
    name: "Google",
    description: "Fast general web search",
    url: "https://www.google.com/search?q=",
    homeUrl: "https://www.google.com",
    color: "#d8dee6",
    bang: "!g",
    aliases: ["!g"],
    category: "web",
  },
  duckduckgo: {
    name: "DuckDuckGo",
    description: "Privacy-first search engine",
    url: "https://duckduckgo.com/?q=",
    homeUrl: "https://duckduckgo.com",
    color: "#cbd3de",
    bang: "!d",
    aliases: ["!d"],
    category: "web",
  },
  brave: {
    name: "Brave",
    description: "Independent private search",
    url: "https://search.brave.com/search?q=",
    homeUrl: "https://search.brave.com",
    color: "#c0c8d4",
    bang: "!b",
    aliases: ["!b"],
    category: "web",
  },
  bing: {
    name: "Bing",
    description: "Microsoft web search",
    url: "https://www.bing.com/search?q=",
    homeUrl: "https://www.bing.com",
    color: "#b4bdc9",
    bang: "!bing",
    aliases: ["!bing"],
    category: "web",
  },
  wikipedia: {
    name: "Wikipedia",
    description: "Knowledge and reference search",
    url: "https://en.wikipedia.org/wiki/Special:Search?search=",
    homeUrl: "https://en.wikipedia.org",
    color: "#e2e7ee",
    bang: "!w",
    aliases: ["!w", "!wiki"],
    category: "knowledge",
  },
  youtube: {
    name: "YouTube",
    description: "Video search and discovery",
    url: "https://www.youtube.com/results?search_query=",
    homeUrl: "https://www.youtube.com",
    color: "#d0d6df",
    bang: "!y",
    aliases: ["!y", "!yt"],
    category: "knowledge",
  },
  github: {
    name: "GitHub",
    description: "Code, repositories, and developers",
    url: "https://github.com/search?q=",
    homeUrl: "https://github.com",
    color: "#e2e7ee",
    bang: "!gh",
    aliases: ["!gh"],
    category: "dev",
  },
  stackoverflow: {
    name: "Stack Overflow",
    description: "Developer questions and solutions",
    url: "https://stackoverflow.com/search?q=",
    homeUrl: "https://stackoverflow.com",
    color: "#c4ccd7",
    bang: "!so",
    aliases: ["!so"],
    category: "dev",
  },
  reddit: {
    name: "Reddit",
    description: "Community discussions and answers",
    url: "https://www.reddit.com/search/?q=",
    homeUrl: "https://www.reddit.com",
    color: "#bcc5d1",
    bang: "!r",
    aliases: ["!r"],
    category: "community",
  },
  maps: {
    name: "Google Maps",
    description: "Places, routes, and navigation",
    url: "https://www.google.com/maps/search/",
    homeUrl: "https://maps.google.com",
    color: "#cfd6df",
    bang: "!m",
    aliases: ["!m", "!maps"],
    category: "knowledge",
  },
  gemini: {
    name: "Gemini",
    description: "Ask Google AI",
    url: "https://gemini.google.com/app?q=",
    homeUrl: "https://gemini.google.com",
    color: "#c8d0db",
    bang: "!gemini",
    aliases: ["!gemini"],
    category: "ai",
  },
  perplexity: {
    name: "Perplexity",
    description: "AI-powered conversational search",
    url: "https://www.perplexity.ai/search?q=",
    homeUrl: "https://www.perplexity.ai",
    color: "#d4dbe4",
    bang: "!ai",
    aliases: ["!ai", "!p"],
    category: "ai",
  },
};

export const ENGINE_KEYS = Object.keys(SEARCH_ENGINES);

// Derived single source of truth for instant !bang shortcuts
export const BANG_MAP = Object.freeze(
  ENGINE_KEYS.reduce((acc, key) => {
    const engine = SEARCH_ENGINES[key];
    const aliases = engine.aliases || (engine.bang ? [engine.bang] : []);
    for (const alias of aliases) {
      acc[alias.toLowerCase()] = key;
    }
    return acc;
  }, {})
);
