import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { CheckIcon, ChevronDownIcon } from "../common/Icons";
import {
  activeContainer,
  activeCookieStoreId,
  containers,
  containersAvailable,
  DEFAULT_STORE_ID,
  initContainers,
  setActiveCookieStoreId,
  usePresence,
} from "../../features";

export default function ContainerPicker() {
  const [open, setOpen] = createSignal(false);
  const { mounted, closing } = usePresence(open, 140);

  let containerRef;
  let triggerRef;

  onMount(() => {
    initContainers();

    const handleOutsideClick = (event) => {
      if (open() && containerRef && !containerRef.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && open()) {
        setOpen(false);
        triggerRef?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    });
  });

  const selectContainer = (cookieStoreId) => {
    setActiveCookieStoreId(cookieStoreId);
    setOpen(false);
    triggerRef?.focus();
  };

  return (
    <Show when={containersAvailable()}>
      <div ref={containerRef} class="relative flex items-center">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open()}
          aria-haspopup="listbox"
          aria-label={`Firefox container: ${activeContainer()?.name || "Default"}`}
          title="Select Firefox Container for opened tabs"
          class={`
            group flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer
            ${
              open() || activeContainer()
                ? "bg-primary-soft text-text-primary"
                : "bg-white/[0.045] text-text-secondary hover:bg-primary-soft hover:text-text-primary"
            }
          `}
        >
          <span
            class="h-2 w-2 shrink-0 rounded-full"
            style={{
              "background-color":
                activeContainer()?.colorCode || "var(--color-text-muted)",
            }}
          />
          <span class="max-w-24 truncate font-semibold">
            {activeContainer()?.name || "Container"}
          </span>
          <ChevronDownIcon
            class="h-3 w-3 shrink-0 text-text-muted transition-transform duration-200"
            style={{ transform: open() ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </button>

        <Show when={mounted()}>
          <div
            role="listbox"
            aria-label="Firefox Containers"
            class={`glass-panel-strong no-scrollbar absolute right-0 top-[calc(100%+8px)] z-50 max-h-64 w-56 overflow-y-auto rounded-2xl border p-1.5 text-left ${
              closing() ? "animate-fade-out" : "animate-fade-in"
            }`}
          >
            <div class="px-2.5 py-1.5 text-[10px] font-semibold tracking-wider text-text-muted uppercase">
              Open Tabs In
            </div>

            <button
              type="button"
              role="option"
              aria-selected={activeCookieStoreId() === DEFAULT_STORE_ID}
              onClick={() => selectContainer(DEFAULT_STORE_ID)}
              class={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                activeCookieStoreId() === DEFAULT_STORE_ID
                  ? "panel-item-active font-semibold text-text-primary"
                  : "text-text-secondary hover:bg-primary-soft/65 hover:text-text-primary"
              }`}
            >
              <span class="flex items-center gap-2 truncate">
                <span class="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30" />
                <span class="truncate">Default (No Container)</span>
              </span>
              <Show when={activeCookieStoreId() === DEFAULT_STORE_ID}>
                <CheckIcon class="h-3.5 w-3.5 shrink-0 text-primary" />
              </Show>
            </button>

            <For each={containers()}>
              {(item) => {
                const isSelected = () =>
                  activeCookieStoreId() === item.cookieStoreId;
                return (
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected()}
                    onClick={() => selectContainer(item.cookieStoreId)}
                    class={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isSelected()
                        ? "panel-item-active font-semibold text-text-primary"
                        : "text-text-secondary hover:bg-primary-soft/65 hover:text-text-primary"
                    }`}
                  >
                    <span class="flex items-center gap-2 truncate">
                      <span
                        class="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          "background-color":
                            item.colorCode || "var(--color-primary)",
                        }}
                      />
                      <span class="truncate">{item.name}</span>
                    </span>
                    <Show when={isSelected()}>
                      <CheckIcon class="h-3.5 w-3.5 shrink-0 text-primary" />
                    </Show>
                  </button>
                );
              }}
            </For>
          </div>
        </Show>
      </div>
    </Show>
  );
}
