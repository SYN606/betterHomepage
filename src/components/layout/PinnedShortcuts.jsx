import { createEffect, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import { EditIcon, PlusIcon, TrashIcon, XIcon } from "../common/Icons";
import {
  isLikelyUrl,
  normalizeUrl,
  normalizeUrlKey,
  openUrl,
  readJsonStorage,
  readStorage,
  usePresence,
  writeJsonStorage,
  writeStorage,
} from "../../features";

function ShortcutIcon(props) {
  const [failed, setFailed] = createSignal(false);

  createEffect(() => {
    props.icon;
    setFailed(false);
  });

  return (
    <Show
      when={props.icon && !failed()}
      fallback={
        <span class="text-[11px] font-semibold text-text-primary uppercase select-none">
          {props.name?.charAt(0) || "?"}
        </span>
      }
    >
      <img
        src={props.icon}
        alt=""
        referrerPolicy="no-referrer"
        class="h-5 w-5 object-contain opacity-95 transition-transform duration-200 group-hover:scale-110"
        onError={() => setFailed(true)}
      />
    </Show>
  );
}

const MAX_SHORTCUTS = 8;
const MIGRATION_KEY = "shortcutsMigrationV1";

const BUILTIN_ICONS = {
  "youtube.com":
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23FF0000' d='M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'/%3E%3C/svg%3E",
  "github.com":
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23F4EFF2' d='M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z'/%3E%3C/svg%3E",
};

const DEFAULT_SHORTCUTS = [];

export default function PinnedShortcuts() {
  const [shortcuts, setShortcuts] = createSignal([]);
  const [showEditor, setShowEditor] = createSignal(false);
  const { mounted, closing } = usePresence(showEditor, 140);
  const [error, setError] = createSignal("");
  const [current, setCurrent] = createSignal({
    index: null,
    name: "",
    url: "",
    icon: "",
  });

  let nameInputRef;

  function getFavicon(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, "");
      if (BUILTIN_ICONS[host]) return BUILTIN_ICONS[host];
      return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`;
    } catch {
      return "";
    }
  }

  const saveShortcuts = (data) => {
    setShortcuts(data);
    writeJsonStorage("pinnedShortcuts", data);
  };

  onMount(() => {
    const saved = readJsonStorage("pinnedShortcuts", null);

    if (Array.isArray(saved)) {
      let next = saved;
      if (!readStorage(MIGRATION_KEY)) {
        next = next.filter(
          (item) =>
            item.url !== "https://google.com" &&
            item.url !== "https://mail.google.com"
        );
        writeStorage(MIGRATION_KEY, "done");
      }

      // Refresh cached built-in icons so older red/colored SVGs upgrade to crisp metallic silver
      let iconsUpdated = false;
      next = next.map((item) => {
        const refreshed = getFavicon(item.url);
        if (refreshed.startsWith("data:image/svg+xml") && item.icon !== refreshed) {
          iconsUpdated = true;
          return { ...item, icon: refreshed };
        }
        return item;
      });

      if (iconsUpdated || next.length !== saved.length) {
        saveShortcuts(next);
        return;
      }
      setShortcuts(next);
      return;
    }

    writeStorage(MIGRATION_KEY, "done");
    saveShortcuts(DEFAULT_SHORTCUTS);
  });

  onMount(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && showEditor()) {
        closeEditor();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => document.removeEventListener("keydown", handleKeyDown));
  });

  const openEditor = (index = null) => {
    setError("");
    if (index !== null) {
      const item = shortcuts()[index];
      setCurrent({ index, ...item });
    } else {
      setCurrent({ index: null, name: "", url: "", icon: "" });
    }
    setShowEditor(true);
    requestAnimationFrame(() => nameInputRef?.focus());
  };

  const closeEditor = () => {
    setShowEditor(false);
    setError("");
  };

  const previewIcon = () => {
    const trimmed = current().url.trim();
    if (!trimmed || !isLikelyUrl(trimmed)) return "";
    return getFavicon(normalizeUrl(trimmed));
  };

  const handleSave = () => {
    const cur = current();
    const trimmedUrl = cur.url.trim();

    if (!trimmedUrl) {
      setError("Please enter a website URL.");
      return;
    }

    if (!isLikelyUrl(trimmedUrl)) {
      setError("Please enter a valid website URL (e.g. github.com).");
      return;
    }

    const url = normalizeUrl(trimmedUrl);
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    const trimmedName =
      cur.name.trim() || parsedUrl.hostname.replace(/^www\./, "");

    const targetKey = normalizeUrlKey(url);
    const currentList = shortcuts();
    const duplicate = currentList.some(
      (item, index) => normalizeUrlKey(item.url) === targetKey && cur.index !== index
    );

    if (duplicate) {
      setError("This shortcut already exists.");
      return;
    }

    const newItem = {
      name: trimmedName,
      url,
      icon: getFavicon(url),
    };

    const updated = [...currentList];
    if (cur.index !== null) {
      updated[cur.index] = newItem;
    } else {
      if (currentList.length >= MAX_SHORTCUTS) {
        setError(`Maximum ${MAX_SHORTCUTS} shortcuts allowed.`);
        return;
      }
      updated.push(newItem);
    }

    saveShortcuts(updated);
    closeEditor();
  };

  const deleteShortcut = (index) => {
    saveShortcuts(shortcuts().filter((_, i) => i !== index));
    closeEditor();
  };

  return (
    <>
      {/* Vertical Left Dock on Desktop, Horizontal Bottom Dock on Mobile */}
      <nav
        aria-label="Pinned shortcuts"
        class="animate-enter-delay-2 fixed left-5 top-1/2 z-20 -translate-y-1/2 max-sm:bottom-20 max-sm:left-1/2 max-sm:top-auto max-sm:-translate-x-1/2 max-sm:translate-y-0"
      >
        <div
          class={`glass-panel flex flex-col items-center gap-2 rounded-full border transition-all duration-200 max-sm:flex-row max-sm:gap-2 ${
            shortcuts().length === 0 ? "p-1.5" : "p-2 max-sm:px-2.5 max-sm:py-2"
          }`}
        >
          <For each={shortcuts()}>
            {(shortcut, index) => (
              <div class="group relative">
                <button
                  type="button"
                  onClick={() => openUrl(shortcut.url)}
                  class="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/[0.06] bg-white/[0.06] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:border-primary/35 hover:bg-primary-soft cursor-pointer sm:h-11 sm:w-11"
                  title={shortcut.name}
                  aria-label={`Open ${shortcut.name}`}
                >
                  <ShortcutIcon icon={shortcut.icon} name={shortcut.name} />
                </button>

                <button
                  type="button"
                  onClick={() => openEditor(index())}
                  class="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/15 bg-[#19141D] text-text-primary shadow-sm opacity-0 transition-all duration-150 hover:scale-110 focus:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 cursor-pointer"
                  title={`Edit ${shortcut.name}`}
                  aria-label={`Edit ${shortcut.name}`}
                >
                  <EditIcon class="w-2.5 h-2.5" />
                </button>
              </div>
            )}
          </For>

          <Show when={shortcuts().length < MAX_SHORTCUTS}>
            <button
              type="button"
              onClick={() => openEditor()}
              class="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-white/[0.12] bg-white/[0.03] text-text-muted transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:border-primary/45 hover:bg-primary-soft hover:text-text-primary cursor-pointer sm:h-11 sm:w-11"
              title="Add shortcut"
              aria-label="Add shortcut"
            >
              <PlusIcon class="w-4 h-4" />
            </button>
          </Show>
        </div>
      </nav>

      {/* Frosted White Modal Editor */}
      <Show when={mounted()}>
        <Portal>
          <div
            class={`fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-4 ${
              closing() ? "animate-backdrop-out" : "animate-backdrop-in"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcut-editor-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeEditor();
            }}
          >
          <div
            class={`glass-modal w-full max-w-sm rounded-3xl border p-6 text-text-primary ${
              closing() ? "animate-fade-out" : "animate-fade-in"
            }`}
          >
            <div class="mb-5 flex items-center justify-between">
              <h2
                id="shortcut-editor-title"
                class="text-lg font-semibold tracking-tight text-text-primary"
              >
                {current().index !== null ? "Edit Shortcut" : "Add Shortcut"}
              </h2>

              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close shortcut editor"
                class="glass-card-hover rounded-full border border-transparent p-1 text-text-muted transition-colors hover:text-text-primary cursor-pointer"
              >
                <XIcon class="w-4 h-4" />
              </button>
            </div>

            <div class="space-y-3.5">
              <div class="space-y-1.5">
                <label
                  for="shortcut-url-input"
                  class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase"
                >
                  Website URL
                </label>
                <div class="panel-input flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 transition-colors">
                  <Show
                    when={previewIcon()}
                    fallback={
                      <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[10px] font-semibold text-text-muted">
                        URL
                      </span>
                    }
                  >
                    <ShortcutIcon
                      icon={previewIcon()}
                      name={current().name || current().url}
                    />
                  </Show>
                  <input
                    id="shortcut-url-input"
                    ref={nameInputRef}
                    type="text"
                    placeholder="github.com"
                    aria-label="Website URL"
                    value={current().url}
                    onInput={(e) =>
                      setCurrent((prev) => ({ ...prev, url: e.currentTarget.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSave();
                    }}
                    class="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted/75 focus-visible:outline-none"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label
                  for="shortcut-name-input"
                  class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase"
                >
                  Name (Optional)
                </label>
                <input
                  id="shortcut-name-input"
                  type="text"
                  placeholder="Auto-filled from domain if blank"
                  aria-label="Shortcut name"
                  value={current().name}
                  onInput={(e) =>
                    setCurrent((prev) => ({ ...prev, name: e.currentTarget.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSave();
                  }}
                  class="panel-input w-full rounded-2xl px-4 py-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted/75 transition-colors"
                />
              </div>
            </div>

            <Show when={error()}>
              <p class="mt-3 text-sm font-medium text-danger" role="alert">
                {error()}
              </p>
            </Show>

            <div class="mt-6 flex items-center justify-between">
              <Show when={current().index !== null} fallback={<div />}>
                <button
                  type="button"
                  onClick={() => deleteShortcut(current().index)}
                  class="flex items-center gap-1.5 text-sm font-medium text-danger transition-opacity hover:opacity-80 cursor-pointer"
                >
                  <TrashIcon class="w-4 h-4" />
                  Delete
                </button>
              </Show>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  class="rounded-xl px-3.5 py-2 text-sm font-medium text-text-muted transition-colors hover:text-text-primary cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  class="panel-item-active rounded-xl px-5 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-primary/60 cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
          </div>
        </Portal>
      </Show>
    </>
  );
}
