import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import {
  BingIcon,
  BraveIcon,
  ChevronDownIcon,
  DuckduckgoIcon,
  GeminiIcon,
  GithubIcon,
  GoogleColorIcon,
  MapsIcon,
  PerplexityIcon,
  RedditIcon,
  SearchIcon,
  SparklesIcon,
  StackoverflowIcon,
  WikipediaIcon,
  YoutubeIcon,
} from "../common/Icons";
import ContainerPicker from "./ContainerPicker";
import DorksMenu from "./DorksMenu";

import {
  useSearchEngine,
  usePresence,
  analyzeInput,
  detectIntent,
  openUrl,
  openUrls,
} from "../../features";

const ENGINE_ICONS = {
  google: GoogleColorIcon,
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
  { key: "gh", prefix: "gh ", label: "gh", desc: "GitHub", Icon: GithubIcon, color: "#F0F6FC" },
  { key: "wiki", prefix: "wiki ", label: "wiki", desc: "Wikipedia", Icon: WikipediaIcon, color: "#E8ECEF" },
  { key: "map", prefix: "map ", label: "map", desc: "Maps", Icon: MapsIcon, color: "#34A853" },
  { key: "calc", prefix: "calc ", label: "calc", desc: "Math", Icon: SparklesIcon, color: "var(--color-primary)" },
  { key: "r", prefix: "r ", label: "r/", desc: "Reddit", Icon: RedditIcon, color: "#FF4500" },
];

export default function SearchBar() {
  const [query, setQuery] = createSignal("");
  const [menuOpen, setMenuOpen] = createSignal(false);
  const { mounted: menuMounted, closing: menuClosing } = usePresence(menuOpen, 140);
  const [showDorks, setShowDorks] = createSignal(false);
  const [shake, setShake] = createSignal(false);

  let inputRef;
  let menuRef;
  let engineBtnRef;
  let shakeTimer = null;

  const { engineKey, setEngineKey, engine, allEngines } =
    useSearchEngine("duckduckgo");

  const ActiveIcon = () => ENGINE_ICONS[engineKey()] || SearchIcon;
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

    const handleGlobalKeyDown = (event) => {
      if (event.key === "Escape" && menuOpen()) {
        setMenuOpen(false);
        engineBtnRef?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleGlobalKeyDown);
    onCleanup(() => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleGlobalKeyDown);
      if (shakeTimer !== null) clearTimeout(shakeTimer);
    });
  });

  const triggerShake = () => {
    if (shakeTimer !== null) clearTimeout(shakeTimer);
    setShake(false);
    requestAnimationFrame(() => {
      setShake(true);
      shakeTimer = setTimeout(() => {
        setShake(false);
        shakeTimer = null;
      }, 250);
    });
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

    if (result.url) openUrl(result.url);
    if (result.urls) openUrls(result.urls);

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
      const live = intent();
      if (live?.type === "calc" && live.result) {
        e.preventDefault();
        setQuery(live.result);
        return;
      }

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
    } else if (current.toLowerCase().startsWith(cmd.prefix)) {
      run(current);
      return;
    } else {
      setQuery(`${cmd.prefix}${current}`);
    }
    inputRef?.focus();
  };

  const insertDork = (value) => {
    if (!inputRef) return;

    const currentQuery = query();
    const position = inputRef.selectionStart ?? currentQuery.length;

    const needsLeadingSpace = position > 0 && currentQuery[position - 1] !== " ";
    const textToInsert = (needsLeadingSpace ? " " : "") + value;

    const next =
      currentQuery.slice(0, position) + textToInsert + currentQuery.slice(position);
    setQuery(next);

    requestAnimationFrame(() => {
      inputRef.focus();
      let targetCursor = position + textToInsert.length;

      if (value === '""') {
        targetCursor = position + (needsLeadingSpace ? 2 : 1);
      }

      inputRef.setSelectionRange(targetCursor, targetCursor);
    });
  };

  return (
    <section class="animate-enter-delay-1 mt-3 flex w-full flex-col items-center gap-3 px-4">
      {/* Sleek Compact Search Bar & Full-Width Aligned Engine Dropdown */}
      <div class="relative flex w-full max-w-[620px] flex-col items-center">
        <div
          style={{ "backdrop-filter": "var(--glass-blur)" }}
          class={`
            glass-input flex w-full items-center gap-2.5
            rounded-full border px-2.5 py-1.5
            transition-all duration-200
            ${shake() ? "animate-shake" : ""}
          `}
        >
          {/* Engine Switcher Button */}
          <button
            ref={engineBtnRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen()}
            aria-haspopup="listbox"
            aria-label={`Search engine: ${engine()?.name || "Search Engine"}. Press to switch.`}
            title={`${engine()?.name || "Search Engine"} (Press Tab when empty to cycle)`}
            class="flex h-8.5 shrink-0 items-center gap-1.5 rounded-full bg-white/[0.07] px-3 text-xs font-semibold text-text-primary transition-colors hover:bg-primary-soft cursor-pointer"
          >
            <Dynamic
              component={ActiveIcon()}
              class="w-4 h-4"
              style={{ color: engine()?.color }}
            />
            <span class="hidden sm:inline font-mono text-xs text-text-muted">
              {engine()?.bang}
            </span>
            <ChevronDownIcon
              class="w-3.5 h-3.5 text-text-muted transition-transform duration-200"
              style={{
                transform: menuOpen() ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          <SearchIcon class="w-4 h-4 text-text-muted shrink-0 opacity-80" />

          <input
            ref={inputRef}
            type="text"
            autofocus
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            aria-label="Search query, URL, calculation, or command"
            placeholder="Search the web, !bangs, calc, docs, or commands…"
            class="flex-1 min-w-0 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted/80 md:text-[15px] font-normal focus-visible:outline-none"
          />

          {/* Live Intent & Calculator Detection Pill */}
          <Show when={intent()}>
            {(live) => (
              <div
                class="panel-item-active animate-fade-in flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-text-primary shrink-0 select-none"
                title={live().label}
              >
                <span class="font-mono">{live().badge}</span>
                <Show when={live().result}>
                  <span class="font-bold">{live().label}</span>
                </Show>
              </div>
            )}
          </Show>
        </div>

        {/* Full-Width 3-Column Search Engine Grid Dropdown */}
        <Show when={menuMounted()}>
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Search engines"
            class={`glass-panel-strong no-scrollbar absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-96 w-full overflow-y-auto overflow-x-hidden rounded-3xl border p-3 ${
              menuClosing() ? "animate-fade-out" : "animate-fade-in"
            }`}
          >
            <div class="mb-2.5 flex items-center justify-between px-2 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
              <span>Search Engines &amp; AI Providers</span>
              <span class="font-mono lowercase">tab to cycle</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
              <For each={allEngines()}>
                {(item) => {
                  const ItemIcon = ENGINE_ICONS[item.key] || SearchIcon;
                  const isSelected = () => engineKey() === item.key;

                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected()}
                      onClick={() => {
                        setEngineKey(item.key);
                        setMenuOpen(false);
                        inputRef?.focus();
                      }}
                      class={`
                        flex items-center gap-3 rounded-xl p-2.5 text-left transition-colors cursor-pointer
                        ${
                          isSelected()
                            ? "panel-item-active text-text-primary"
                            : "text-text-secondary hover:bg-primary-soft/65 hover:text-text-primary"
                        }
                      `}
                    >
                      <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                        <Dynamic
                          component={ItemIcon}
                          class="w-4.5 h-4.5"
                          style={{ color: item.color }}
                        />
                      </div>

                      <div class="flex flex-1 flex-col min-w-0">
                        <div class="flex items-center justify-between gap-1">
                          <span class="text-sm font-semibold leading-tight truncate">
                            {item.name}
                          </span>
                          <span class="font-mono text-xs font-bold text-text-muted">
                            {item.bang}
                          </span>
                        </div>
                        <span class="text-xs text-text-muted leading-tight truncate">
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

      {/* Interactive Command Chips + Compact Dorks Menu Trigger (single row on desktop) */}
      <div class="flex max-w-4xl flex-wrap items-center justify-center gap-1.5 sm:flex-nowrap">
        <For each={QUICK_COMMANDS}>
          {(item) => {
            const isMatching = () => query().toLowerCase().startsWith(item.prefix);

            return (
              <button
                type="button"
                onClick={() => handleCommandClick(item)}
                class={`
                  group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-150 cursor-pointer
                  ${
                    isMatching()
                      ? "border-primary/35 bg-primary-soft text-text-primary shadow-sm"
                      : "border-white/[0.06] bg-white/[0.045] text-text-secondary hover:border-primary/25 hover:bg-primary-soft hover:text-text-primary"
                  }
                `}
                title={`Click to set prefix: "${item.prefix}"`}
              >
                <Dynamic
                  component={item.Icon}
                  class="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-110"
                  style={{ color: item.color }}
                />
                <span class="font-mono font-bold">{item.label}</span>
                <span class="hidden md:inline opacity-85">{item.desc}</span>
              </button>
            );
          }}
        </For>

        <DorksMenu
          open={showDorks()}
          onToggle={(next) => {
            setShowDorks(next);
            if (next) setMenuOpen(false);
          }}
          query={query()}
          engineKey={engineKey()}
          onSwitchEngine={(key) => setEngineKey(key)}
          onInsert={insertDork}
        />

        <ContainerPicker />
      </div>
    </section>
  );
}
