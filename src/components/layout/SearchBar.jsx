import { createSignal, onCleanup, onMount, Show, For } from "solid-js";
import {
  BingIcon,
  BraveIcon,
  ChevronDownIcon,
  DuckduckgoIcon,
  GeminiIcon,
  GithubIcon,
  GoogleIcon,
  MapsIcon,
  PerplexityIcon,
  RedditIcon,
  SearchIcon,
  SparklesIcon,
  StackoverflowIcon,
  WikipediaIcon,
  YoutubeIcon,
} from "../common/Icons";

import {
  useSearchEngine,
  DORK_CATEGORIES,
  analyzeInput,
  detectIntent,
} from "../../features";

const ENGINE_ICONS = {
  google: GoogleIcon,
  duckduckgo: DuckduckgoIcon,
  brave: BraveIcon,
  bing: BingIcon,
  wikipedia: WikipediaIcon,
  youtube: YoutubeIcon,
  github: GithubIcon,
  reddit: RedditIcon,
  stackoverflow: StackoverflowIcon,
  maps: MapsIcon,
  gemini: GeminiIcon,
  perplexity: PerplexityIcon,
};

const QUICK_COMMANDS = [
  { key: "yt", prefix: "yt ", label: "yt", desc: "YouTube", Icon: YoutubeIcon, color: "#FF0000" },
  { key: "gh", prefix: "gh ", label: "gh", desc: "GitHub", Icon: GithubIcon, color: "#FFFFFF" },
  { key: "wiki", prefix: "wiki ", label: "wiki", desc: "Wikipedia", Icon: WikipediaIcon, color: "#FFFFFF" },
  { key: "map", prefix: "map ", label: "map", desc: "Maps", Icon: MapsIcon, color: "#34A853" },
  { key: "calc", prefix: "calc ", label: "calc", desc: "Math", Icon: SparklesIcon, color: "#38bdf8" },
  { key: "r", prefix: "r ", label: "r/", desc: "Reddit", Icon: RedditIcon, color: "#FF4500" },
];

export default function SearchBar() {
  const [query, setQuery] = createSignal("");
  const [menuOpen, setMenuOpen] = createSignal(false);
  const [showDorks, setShowDorks] = createSignal(false);
  const [activeDorkTab, setActiveDorkTab] = createSignal("all");
  const [shake, setShake] = createSignal(false);

  let inputRef;
  let menuRef;
  let engineBtnRef;

  const { engineKey, setEngineKey, engine, allEngines } =
    useSearchEngine("duckduckgo");

  const ActiveIcon = () => ENGINE_ICONS[engineKey()] || SearchIcon;
  const activeColor = () => engine()?.color || "#ffffff";
  const intent = () => detectIntent(query());

  onMount(() => {
    inputRef?.focus();

    const handleOutsideClick = (event) => {
      if (
        menuOpen() &&
        menuRef &&
        !menuRef.contains(event.target) &&
        engineBtnRef &&
        !engineBtnRef.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    onCleanup(() => {
      document.removeEventListener("mousedown", handleOutsideClick);
    });
  });

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 250);
  };

  const run = (manualQuery) => {
    const rawQuery = typeof manualQuery === "string" ? manualQuery : query();
    const finalQuery = rawQuery.trim();

    if (!finalQuery) {
      triggerShake();
      return;
    }

    const result = analyzeInput(finalQuery, engineKey());

    if (!result) {
      triggerShake();
      return;
    }

    if (result.url) {
      window.open(result.url, "_blank", "noopener,noreferrer");
    }

    if (result.urls) {
      result.urls.forEach((url) => {
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }

    setQuery("");
    setMenuOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      run();
    } else if (e.key === "Escape") {
      setMenuOpen(false);
      setShowDorks(false);
    } else if (e.key === "Tab") {
      // If a math calculation was live-detected, Tab autocompletes the result
      const live = intent();
      if (live?.type === "calc" && live.result) {
        e.preventDefault();
        setQuery(live.result);
        return;
      }

      // If search bar is empty, Tab cycles through search engines
      if (!query()) {
        e.preventDefault();
        const engines = allEngines();
        const currentIndex = engines.findIndex((item) => item.key === engineKey());
        const nextIndex = (currentIndex + 1) % engines.length;
        setEngineKey(engines[nextIndex].key);
      }
    }
  };

  const handleCommandClick = (cmd) => {
    const current = query().trim();
    if (!current) {
      setQuery(cmd.prefix);
    } else if (current.startsWith(cmd.prefix)) {
      run(current);
      return;
    } else {
      setQuery(`${cmd.prefix}${current}`);
    }
    inputRef?.focus();
  };

  const insertDork = (value) => {
    if (!inputRef) return;

    const position = inputRef.selectionStart || 0;
    const currentQuery = query();

    // Smart spacing: insert a leading space if needed
    const needsLeadingSpace = position > 0 && currentQuery[position - 1] !== " ";
    const textToInsert = (needsLeadingSpace ? " " : "") + value;

    const next =
      currentQuery.slice(0, position) + textToInsert + currentQuery.slice(position);
    setQuery(next);

    requestAnimationFrame(() => {
      inputRef.focus();
      let targetCursor = position + textToInsert.length;

      // Smart cursor positioning inside quotes or right after colons
      if (value === '""') {
        targetCursor = position + (needsLeadingSpace ? 2 : 1);
      } else if (value.endsWith(":")) {
        targetCursor = position + textToInsert.length;
      }

      inputRef.setSelectionRange(targetCursor, targetCursor);
    });
  };

  const isDorkActive = (dorkValue) => {
    const q = query().toLowerCase();
    const term = dorkValue.trim().toLowerCase();
    return q.includes(term);
  };

  const filteredDorkCategories = () => {
    const active = activeDorkTab();
    if (active === "all") return DORK_CATEGORIES;
    return DORK_CATEGORIES.filter((cat) => cat.id === active);
  };

  return (
    <section class="mt-4 flex w-full flex-col items-center gap-4 px-4">
      {/* Search Input Container & Dropdown Wrapper */}
      <div class="relative flex w-full max-w-3xl flex-col items-center">
        {/* Floating Transparent Glass Search Box */}
        <div
          style={{
            "background-color": "rgba(255, 255, 255, 0.015)",
            "box-shadow": "0 8px 32px 0 rgba(0, 0, 0, 0.2)",
          }}
          class={`
            flex w-full items-center gap-3
            rounded-full border border-white/10 px-3.5 py-2.5
            backdrop-blur-md transition-all duration-300
            focus-within:border-white/25 focus-within:bg-white/3 focus-within:shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]
            ${shake() ? "animate-shake" : ""}
          `}
        >
          {/* Engine Switcher Button */}
          <button
            ref={engineBtnRef}
            onClick={() => setMenuOpen((prev) => !prev)}
            title={`${engine()?.name || "Search Engine"} (Press Tab when empty to cycle)`}
            class="flex h-9 shrink-0 items-center gap-2 rounded-full border border-white/5 bg-white/4 px-3.5 text-xs font-semibold text-text-primary backdrop-blur-sm transition hover:border-white/15 hover:bg-white/8 cursor-pointer"
          >
            {(() => {
              const Icon = ActiveIcon();
              return <Icon class="w-4 h-4" style={{ color: activeColor() }} />;
            })()}
            <span class="hidden sm:inline font-mono text-[11px] text-text-muted">
              {engine()?.bang}
            </span>
            <ChevronDownIcon
              class="w-3.5 h-3.5 text-text-muted transition-transform duration-200"
              style={{
                transform: menuOpen() ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          <SearchIcon class="w-4 h-4 text-text-muted shrink-0 opacity-70" />

          <input
            ref={inputRef}
            autofocus
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search the web, !bangs, calc, docs, or commands…"
            class="flex-1 min-w-0 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted/60 md:text-base font-normal"
          />

          {/* Live Intent & Calculator Detection Pill */}
          <Show when={intent()}>
            {(() => {
              const live = intent();
              return (
                <div
                  style={{
                    "border-color": `${live.color}50`,
                    "background-color": `${live.color}15`,
                    color: live.color,
                  }}
                  class="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shrink-0 backdrop-blur-md transition-all select-none"
                  title={live.label}
                >
                  <span class="font-mono">{live.badge}</span>
                  <Show when={live.result}>
                    <span class="font-bold text-text-primary">{live.label}</span>
                  </Show>
                </div>
              );
            })()}
          </Show>
        </div>

        {/* 2-Column Categorized Search Engine Grid Dropdown */}
        <Show when={menuOpen()}>
          <div
            ref={menuRef}
            style={{
              "background-color": "rgba(12, 16, 26, 0.88)",
              "box-shadow":
                "0 16px 48px 0 rgba(0, 0, 0, 0.6), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)",
            }}
            class="no-scrollbar absolute left-0 top-[calc(100%+0.5rem)] z-50 max-h-96 w-full max-w-lg overflow-y-auto overflow-x-hidden rounded-3xl border border-white/10 p-3 backdrop-blur-2xl transition-all"
          >
            <div class="mb-2 flex items-center justify-between px-2 text-[10px] font-semibold tracking-wider text-text-muted uppercase">
              <span>Search Engines & AI Providers</span>
              <span class="font-mono lowercase">tab to cycle</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <For each={allEngines()}>
                {(item) => {
                  const ItemIcon = ENGINE_ICONS[item.key] || SearchIcon;
                  const itemColor = item.color || "#ffffff";
                  const isSelected = () => engineKey() === item.key;

                  return (
                    <button
                      onClick={() => {
                        setEngineKey(item.key);
                        setMenuOpen(false);
                      }}
                      class={`
                        flex items-center gap-2.5 rounded-2xl p-2 text-left transition cursor-pointer border
                        ${
                          isSelected()
                            ? "border-white/20 bg-white/10 text-text-primary shadow-sm"
                            : "border-transparent text-text-secondary hover:border-white/8 hover:bg-white/4 hover:text-text-primary"
                        }
                      `}
                    >
                      <div
                        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/5"
                        style={{
                          "border-color": isSelected()
                            ? `${itemColor}50`
                            : undefined,
                        }}
                      >
                        <ItemIcon
                          class="w-4 h-4"
                          style={{ color: itemColor }}
                        />
                      </div>

                      <div class="flex flex-1 flex-col min-w-0">
                        <div class="flex items-center justify-between gap-1">
                          <span class="text-xs font-semibold leading-tight truncate">
                            {item.name}
                          </span>
                          <span class="font-mono text-[10px] font-bold text-text-muted">
                            {item.bang}
                          </span>
                        </div>
                        <span class="text-[10px] text-text-muted/80 leading-tight truncate">
                          {item.description}
                        </span>
                      </div>
                    </button>
                  );
                }}
              </For>
            </div>
          </div>
        </Show>
      </div>

      {/* Interactive Command Badges */}
      <div class="flex flex-wrap items-center justify-center gap-1.5">
        <For each={QUICK_COMMANDS}>
          {(item) => {
            const Icon = item.Icon;
            const isMatching = () => query().toLowerCase().startsWith(item.prefix);

            return (
              <button
                onClick={() => handleCommandClick(item)}
                style={{
                  "border-color": isMatching() ? `${item.color}60` : undefined,
                  "background-color": isMatching() ? `${item.color}15` : undefined,
                }}
                class={`
                  group flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm transition cursor-pointer
                  ${
                    isMatching()
                      ? "text-text-primary"
                      : "border-white/5 bg-white/1.5 text-text-muted hover:border-white/15 hover:bg-white/6 hover:text-text-primary"
                  }
                `}
                title={`Click to set prefix: "${item.prefix}"`}
              >
                <Icon class="h-3 w-3 shrink-0" style={{ color: item.color }} />
                <span class="font-mono font-bold">{item.label}</span>
                <span class="text-[10px] opacity-75">{item.desc}</span>
              </button>
            );
          }}
        </For>
      </div>

      {/* Toggle Advanced Search */}
      <button
        onClick={() => setShowDorks((prev) => !prev)}
        class="text-xs font-medium text-text-muted/80 transition hover:text-text-primary cursor-pointer mt-0.5 flex items-center gap-1.5"
      >
        <span>Advanced Google Dorks</span>
        <span class="text-[10px]">{showDorks() ? "▲" : "▼"}</span>
      </button>

      {/* Advanced Search Dorks Tabbed Panel */}
      <Show when={showDorks()}>
        <div
          style={{
            "background-color": "rgba(12, 16, 26, 0.7)",
            "box-shadow":
              "0 8px 32px 0 rgba(0, 0, 0, 0.35), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
          }}
          class="no-scrollbar flex w-full max-w-3xl flex-col gap-3 rounded-3xl border border-white/10 p-4 text-left backdrop-blur-2xl transition-all"
        >
          {/* Segmented Category Filter Tabs */}
          <div class="flex flex-wrap items-center gap-1 border-b border-white/5 pb-2.5">
            <button
              onClick={() => setActiveDorkTab("all")}
              class={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                activeDorkTab() === "all"
                  ? "bg-white/15 text-text-primary"
                  : "text-text-muted hover:bg-white/5 hover:text-text-primary"
              }`}
            >
              All Categories
            </button>

            <For each={DORK_CATEGORIES}>
              {(category) => (
                <button
                  onClick={() => setActiveDorkTab(category.id)}
                  class={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    activeDorkTab() === category.id
                      ? "bg-white/15 text-text-primary"
                      : "text-text-muted hover:bg-white/5 hover:text-text-primary"
                  }`}
                >
                  {category.title}
                </button>
              )}
            </For>
          </div>

          {/* Dork Operator Chips Grid */}
          <div class="space-y-3 max-h-80 overflow-y-auto no-scrollbar pr-1">
            <For each={filteredDorkCategories()}>
              {(category) => (
                <div class="space-y-1.5">
                  <h4 class="font-semibold text-text-muted tracking-wide uppercase text-[9px]">
                    {category.title}
                  </h4>

                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    <For each={category.items}>
                      {(dork) => {
                        const active = () => isDorkActive(dork.value);

                        return (
                          <button
                            onClick={() => insertDork(dork.value)}
                            title={dork.desc}
                            class={`
                              flex flex-col rounded-xl border p-2 text-left transition cursor-pointer backdrop-blur-sm
                              ${
                                active()
                                  ? "border-white/30 bg-white/12 text-text-primary shadow-sm"
                                  : "border-white/5 bg-white/2 text-text-secondary hover:border-white/15 hover:bg-white/6 hover:text-text-primary"
                              }
                            `}
                          >
                            <span class="font-mono text-xs font-semibold truncate leading-tight">
                              {dork.label}
                            </span>
                            <span class="text-[10px] text-text-muted truncate leading-tight mt-0.5">
                              {dork.desc}
                            </span>
                          </button>
                        );
                      }}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>
    </section>
  );
}
