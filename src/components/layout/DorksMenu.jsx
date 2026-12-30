import { createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import {
  ChevronRightIcon,
  GoogleColorIcon,
  MoreVerticalIcon,
  SearchIcon,
  TerminalIcon,
  XIcon,
} from "../common/Icons";
import { DORK_CATEGORIES, usePresence } from "../../features";

export default function DorksMenu(props) {
  const [activeTab, setActiveTab] = createSignal("all");
  const [filterText, setFilterText] = createSignal("");
  const { mounted, closing } = usePresence(() => props.open, 140);

  let panelRef;
  let triggerRef;
  let filterInputRef;

  const closeMenu = () => {
    props.onToggle?.(false);
    setFilterText("");
  };

  onMount(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && props.open) {
        closeMenu();
        triggerRef?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => {
      document.removeEventListener("keydown", handleKeyDown);
    });
  });

  const isDorkActive = (dorkValue) => {
    const q = (props.query || "").toLowerCase();
    const term = dorkValue.trim().toLowerCase();
    return Boolean(term) && q.includes(term);
  };

  const filteredCategories = createMemo(() => {
    const tab = activeTab();
    const search = filterText().trim().toLowerCase();

    const scoped =
      tab === "all"
        ? DORK_CATEGORIES
        : DORK_CATEGORIES.filter((cat) => cat.id === tab);

    if (!search) return scoped;

    return scoped
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            item.label.toLowerCase().includes(search) ||
            item.value.toLowerCase().includes(search) ||
            item.desc.toLowerCase().includes(search)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  });

  const handleTriggerClick = () => {
    const next = !props.open;
    props.onToggle?.(next);
    if (next) {
      requestAnimationFrame(() => filterInputRef?.focus());
    } else {
      setFilterText("");
    }
  };

  return (
    <div class="relative flex items-center">
      {/* Compact Breadcrumb-Style Menu Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleTriggerClick}
        aria-expanded={props.open}
        aria-haspopup="dialog"
        aria-label="Open Search Dorks menu"
        title="Advanced search operators (Dorks)"
        class={`
          group flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-150 cursor-pointer
          ${
            props.open
              ? "border-primary/35 bg-primary-soft text-text-primary shadow-sm"
              : "border-white/[0.06] bg-white/[0.045] text-text-secondary hover:border-primary/25 hover:bg-primary-soft hover:text-text-primary"
          }
        `}
      >
        <MoreVerticalIcon class="h-3.5 w-3.5 shrink-0 opacity-85" />
        <span class="font-semibold">Dorks</span>
      </button>

      {/* Single Frosted White Outer Shell — Flat, Borderless Operator Grid Inside */}
      <Show when={mounted()}>
        <Portal>
          <div
            class={`fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-4 ${
              closing() ? "animate-backdrop-out" : "animate-backdrop-in"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dorks-menu-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeMenu();
            }}
          >
          <div
            ref={panelRef}
            class={`glass-modal flex max-h-[82vh] w-full max-w-3xl flex-col gap-3.5 rounded-3xl border p-5 text-left text-text-primary ${
              closing() ? "animate-fade-out" : "animate-fade-in"
            }`}
          >
            {/* Header Breadcrumb Bar */}
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0">
                <TerminalIcon class="h-4.5 w-4.5 shrink-0" style={{ color: "var(--color-rose-gold)" }} />
                <span class="text-sm text-text-muted">Search</span>
                <ChevronRightIcon class="h-4 w-4 text-text-muted/60" />
                <h2
                  id="dorks-menu-title"
                  class="text-base font-semibold tracking-tight text-text-primary truncate"
                >
                  Advanced Dorks
                </h2>
              </div>

              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close dorks menu"
                class="rounded-full p-1 text-text-muted transition-colors hover:bg-primary-soft/70 hover:text-text-primary cursor-pointer"
              >
                <XIcon class="h-4 w-4" />
              </button>
            </div>

            {/* Borderless Filter Input + Engine Compatibility Hint */}
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div class="panel-input flex flex-1 items-center gap-2 rounded-xl px-3.5 py-2">
                <SearchIcon class="h-4 w-4 text-text-muted shrink-0" />
                <input
                  ref={filterInputRef}
                  type="text"
                  value={filterText()}
                  onInput={(e) => setFilterText(e.currentTarget.value)}
                  placeholder="Filter operators (e.g. pdf, site, login)…"
                  aria-label="Filter search operators"
                  class="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted/75 focus-visible:outline-none"
                />
                <Show when={filterText()}>
                  <button
                    type="button"
                    onClick={() => setFilterText("")}
                    aria-label="Clear filter"
                    class="text-text-muted hover:text-text-primary cursor-pointer"
                  >
                    <XIcon class="h-3.5 w-3.5" />
                  </button>
                </Show>
              </div>

              <Show when={props.engineKey !== "google"}>
                <button
                  type="button"
                  onClick={() => props.onSwitchEngine?.("google")}
                  class="panel-item flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
                  title="Some operators like ext: and allinurl: work best on Google"
                >
                  <GoogleColorIcon class="h-3.5 w-3.5" />
                  <span>Switch to Google</span>
                </button>
              </Show>
            </div>

            {/* Borderless Category Tabs */}
            <div class="flex flex-wrap items-center gap-1 border-b border-white/[0.07] pb-2.5">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab() === "all"
                    ? "panel-item-active text-text-primary"
                    : "text-text-muted hover:bg-primary-soft/60 hover:text-text-primary"
                }`}
              >
                All Categories
              </button>

              <For each={DORK_CATEGORIES}>
                {(category) => (
                  <button
                    type="button"
                    onClick={() => setActiveTab(category.id)}
                    class={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      activeTab() === category.id
                        ? "panel-item-active text-text-primary"
                        : "text-text-muted hover:bg-primary-soft/60 hover:text-text-primary"
                    }`}
                  >
                    {category.title}
                  </button>
                )}
              </For>
            </div>

            {/* Isolated scroll layer for smooth 60/120fps scrolling */}
            <div
              style={{
                contain: "content",
                transform: "translateZ(0)",
                "overscroll-behavior": "contain",
              }}
              class="no-scrollbar flex-1 space-y-4 overflow-y-auto pb-2 pr-1"
            >
              <Show
                when={filteredCategories().length > 0}
                fallback={
                  <p class="py-8 text-center text-sm text-text-muted">
                    No operators match “{filterText()}”.
                  </p>
                }
              >
                <For each={filteredCategories()}>
                  {(category) => (
                    <div class="space-y-1.5">
                      <h3 class="px-1 text-[11px] font-semibold tracking-wider text-text-muted uppercase">
                        {category.title}
                      </h3>

                      <div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3">
                        <For each={category.items}>
                          {(dork) => {
                            const active = () => isDorkActive(dork.value);
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  props.onInsert?.(dork.value);
                                  closeMenu();
                                }}
                                title={dork.desc}
                                class={`
                                  flex flex-col rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer
                                  ${
                                    active()
                                      ? "panel-item-active text-text-primary"
                                      : "panel-item text-text-secondary hover:text-text-primary"
                                  }
                                `}
                              >
                                <span class="font-mono text-sm font-semibold leading-tight truncate">
                                  {dork.label}
                                </span>
                                <span class="mt-0.5 text-xs leading-tight text-text-muted truncate">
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
              </Show>
            </div>
          </div>
          </div>
        </Portal>
      </Show>
    </div>
  );
}
