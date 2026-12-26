import { createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from "./Icons";

/**
 * Custom dark-themed select menu replacing Firefox's clunky native <select> popup.
 * Supports optional live search filtering for long lists like IANA timezones.
 */
export default function SelectMenu(props) {
  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");

  let containerRef;
  let searchRef;

  const selectedOption = createMemo(() =>
    props.options.find((opt) => opt.value === props.value) || props.options[0]
  );

  const filteredOptions = createMemo(() => {
    const q = query().trim().toLowerCase();
    if (!q) return props.options;
    return props.options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q)
    );
  });

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  onMount(() => {
    const handleOutside = (e) => {
      if (open() && containerRef && !containerRef.contains(e.target)) {
        close();
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape" && open()) {
        e.stopPropagation();
        close();
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    onCleanup(() => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    });
  });

  const toggle = () => {
    const next = !open();
    if (next) {
      setOpen(true);
      if (props.searchable) {
        requestAnimationFrame(() => searchRef?.focus());
      }
    } else {
      close();
    }
  };

  return (
    <div ref={containerRef} class="relative w-full">
      <button
        id={props.id}
        type="button"
        onClick={toggle}
        aria-expanded={open()}
        aria-haspopup="listbox"
        class="panel-input flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-sm text-text-primary outline-none transition-colors cursor-pointer"
      >
        <span class="truncate">{selectedOption()?.label || props.placeholder}</span>
        <ChevronDownIcon
          class="h-4 w-4 shrink-0 text-text-muted transition-transform duration-200"
          style={{ transform: open() ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>

      <Show when={open()}>
        <div
          role="listbox"
          class="animate-fade-in absolute left-0 right-0 top-[calc(100%+6px)] z-50 flex max-h-60 flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#19141D] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85)]"
        >
          <Show when={props.searchable}>
            <div class="flex items-center gap-2 border-b border-white/[0.07] px-3 py-2">
              <SearchIcon class="h-3.5 w-3.5 shrink-0 text-text-muted" />
              <input
                ref={searchRef}
                type="text"
                value={query()}
                onInput={(e) => setQuery(e.currentTarget.value)}
                placeholder={props.searchPlaceholder || "Search…"}
                aria-label={props.searchPlaceholder || "Filter options"}
                class="w-full bg-transparent text-xs text-text-primary outline-none placeholder:text-text-muted/75 focus-visible:outline-none"
              />
              <Show when={query()}>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  class="text-text-muted hover:text-text-primary cursor-pointer"
                >
                  <XIcon class="h-3 w-3" />
                </button>
              </Show>
            </div>
          </Show>

          <div
            style={{ contain: "content", "overscroll-behavior": "contain" }}
            class="flex-1 overflow-y-auto p-1.5"
          >
            <Show
              when={filteredOptions().length > 0}
              fallback={
                <p class="py-4 text-center text-xs text-text-muted">
                  No matches found.
                </p>
              }
            >
              <For each={filteredOptions()}>
                {(opt) => {
                  const active = () => opt.value === props.value;
                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={active()}
                      onClick={() => {
                        props.onChange?.(opt.value);
                        close();
                      }}
                      class={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        active()
                          ? "bg-primary-soft font-semibold text-text-primary"
                          : "text-text-secondary hover:bg-white/[0.07] hover:text-text-primary"
                      }`}
                    >
                      <span class="truncate">{opt.label}</span>
                      <Show when={active()}>
                        <CheckIcon class="h-3.5 w-3.5 shrink-0 text-primary" />
                      </Show>
                    </button>
                  );
                }}
              </For>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}
