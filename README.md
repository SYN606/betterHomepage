# Better Homepage

A sleek, hyper-minimalist Firefox & Chrome custom new tab replacement focused on keyboard efficiency, search intelligence, power-user shortcuts, and a dark glassmorphism UI — powered by **SolidJS** for fast startup and low memory footprint.

![SolidJS](https://img.shields.io/badge/SolidJS-1.9-2c4f7c?logo=solid&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-Supported-FF7139?logo=firefoxbrowser&logoColor=white)

## Key Features

* **Instant Startup:** Built with SolidJS fine-grained reactivity (no Virtual DOM) with lazy-loaded onboarding modal.
* **Zero Theme Flash (FOUC-Free) & MV3 CSP-Compliant:** Externalized `theme-init.js` and JS-activated font loading avoid inline scripts and inline event handlers.
* **Unified Search Brain:** Differentiates between search queries, raw URLs (including `localhost:PORT`, validated IPv4/CIDR ranges, and domains), math expressions, CVEs, crypto addresses, usernames, emails, and prefix shortcuts.
* **Instant Engine Switching:** Switch between search providers (DuckDuckGo, Google, Brave, Bing, YouTube, GitHub, Reddit, Wikipedia, Stack Overflow, Maps, Gemini, Perplexity) via the dropdown, `!bangs`, or `Tab`.
* **Breadcrumb Dorks Menu:** Opens advanced search operators in a filterable, categorized glassmorphic modal menu without cluttering the hero layout — complete with a one-click Google compatibility switch.
* **Theme & Wallpaper Engine:** Midnight (Sakura Plum) & Cyberpunk glass themes, optional breathing katakana watermark, drift-free analog watch dial, random wallpapers, and IndexedDB-backed custom image uploads.
* **Multi-Tab Extension Support:** Uses `browser.tabs.create` / `chrome.tabs.create` for OSINT multi-tab lookups so Firefox's popup blocker doesn't drop tabs.

## Quick Command Shortcuts

| Prefix | Target Destination | Example Query |
| --- | --- | --- |
| `yt` | YouTube Search | `yt solidjs tutorial` |
| `gh` | GitHub Search | `gh solidjs` |
| `wiki` | Wikipedia Search | `wiki linux` |
| `map` / `maps` | Google Maps | `map delhi` |
| `r` / `reddit` | Reddit Search | `r webdev` |
| `calc` | Math Evaluation | `calc 22*7` |
| `npm` | NPM Package Search | `npm solid-js` |
| `gm` / `mail` | Gmail Inbox | `gm` |

## Tech Stack

* **UI Library:** SolidJS 1.9
* **Build Tool:** Vite (`rolldown-vite`) + `vite-plugin-solid`
* **Styling:** Tailwind CSS v4 + reusable glassmorphism CSS tokens
* **Icons:** `lucide-solid` & `solid-icons` (with dynamic `title` HTML injection disabled)
* **Testing:** Bun test runner for `searchBrain` & `inputUtils`

## Development & Packaging

```bash
bun install      # Install dependencies
bun run dev      # Start dev server
bun run test     # Run unit tests
bun run lint     # Run ESLint
bun run build    # Build extension to extension/
bun run package  # Build + package zip into web-ext-artifacts/
bun run package:lint # Validate extension/ with web-ext lint
```

## Loading into Firefox

1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…**.
3. Select `extension/manifest.json`.
