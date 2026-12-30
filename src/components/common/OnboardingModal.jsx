import { createSignal, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import { CheckIcon, CopyIcon, XIcon } from "./Icons";
import { getExtensionUrl } from "../../features";

const PREFERENCES_URL = "about:preferences#home";

export default function OnboardingModal(props) {
  const [copiedKey, setCopiedKey] = createSignal("");
  const [copyFailed, setCopyFailed] = createSignal(false);

  const homepageUrl = getExtensionUrl("index.html");

  onMount(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        props.onClose?.();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => document.removeEventListener("keydown", handleKeyDown));
  });

  const copyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setCopyFailed(false);
      setTimeout(() => {
        if (copiedKey() === key) setCopiedKey("");
      }, 3000);
    } catch {
      setCopyFailed(true);
      setCopiedKey("");
    }
  };

  return (
    <Portal>
      <div
        class="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose?.();
      }}
    >
      <div class="glass-modal animate-fade-in relative w-full max-w-lg rounded-3xl border p-6 text-text-primary">
        <button
          type="button"
          onClick={() => props.onClose?.()}
          aria-label="Close welcome dialog"
          class="glass-card-hover absolute right-5 top-5 rounded-full border border-transparent p-1.5 text-text-muted transition-colors hover:text-text-primary cursor-pointer"
          title="Close modal"
        >
          <XIcon class="w-4.5 h-4.5" />
        </button>

        <div class="mb-5 flex items-center gap-3.5">
          <div class="glass-card flex h-11 w-11 items-center justify-center rounded-2xl border p-1.5">
            <img src={getExtensionUrl("logo.png")} alt="BetterHomepage logo" class="h-full w-full object-contain" />
          </div>

          <div>
            <h1
              id="onboarding-title"
              class="text-xl font-semibold tracking-tight text-text-primary"
            >
              Welcome to BetterHomepage
            </h1>
            <p class="text-sm text-text-secondary">
              Your focus-driven home &amp; start page
            </p>
          </div>
        </div>

        <div class="panel-item mb-5 rounded-2xl p-4">
          <h2 class="mb-1 text-base font-medium text-text-primary">
            Set as Default Homepage
          </h2>
          <p class="text-sm leading-relaxed text-text-secondary">
            New tabs are already powered by BetterHomepage. To also use it as your
            startup homepage in Firefox, copy the URLs below into your browser settings.
          </p>
        </div>

        <div class="mb-5 space-y-2.5 text-sm font-medium text-text-secondary">
          <div class="flex items-center gap-2.5">
            <CheckIcon class="w-4 h-4" style={{ color: "var(--color-primary-deep)" }} /> Instant keyboard-first search &amp; bangs
          </div>
          <div class="flex items-center gap-2.5">
            <CheckIcon class="w-4 h-4" style={{ color: "var(--color-primary-deep)" }} /> Clean, distraction-free environment
          </div>
          <div class="flex items-center gap-2.5">
            <CheckIcon class="w-4 h-4" style={{ color: "var(--color-primary-deep)" }} /> Japanese Sakura artwork &amp; custom clock
          </div>
        </div>

        <div class="panel-item mb-3 rounded-xl p-3.5">
          <div class="mb-1.5 flex items-center justify-between gap-2">
            <p class="text-xs font-semibold tracking-widest text-text-muted uppercase">
              1. Homepage URL
            </p>
            <button
              type="button"
              onClick={() => copyText(homepageUrl, "homepage")}
              class="glass-card-hover flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1 text-xs font-semibold text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
            >
              {copiedKey() === "homepage" ? (
                <>
                  <CheckIcon class="w-3.5 h-3.5 text-primary" />
                  <span class="text-primary">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon class="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div
            style={{ "font-family": "var(--font-mono)" }}
            class="break-all text-sm text-text-secondary select-all"
          >
            {homepageUrl}
          </div>
        </div>

        <div class="panel-item mb-4 rounded-xl p-3.5">
          <div class="mb-1.5 flex items-center justify-between gap-2">
            <p class="text-xs font-semibold tracking-widest text-text-muted uppercase">
              2. Paste in Firefox address bar
            </p>
            <button
              type="button"
              onClick={() => copyText(PREFERENCES_URL, "prefs")}
              class="glass-card-hover flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1 text-xs font-semibold text-text-secondary transition-colors hover:text-text-primary cursor-pointer"
            >
              {copiedKey() === "prefs" ? (
                <>
                  <CheckIcon class="w-3.5 h-3.5 text-primary" />
                  <span class="text-primary">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon class="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div
            style={{ "font-family": "var(--font-mono)" }}
            class="break-all text-sm text-text-secondary select-all"
          >
            {PREFERENCES_URL}
          </div>
        </div>

        <Show when={copyFailed()}>
          <p class="mb-3 text-center text-sm font-medium text-danger" role="alert">
            Clipboard blocked — select and copy the URLs manually above.
          </p>
        </Show>

        <div class="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => copyText(homepageUrl, "homepage")}
            class="panel-item-active flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-primary/60 cursor-pointer"
          >
            <CopyIcon class="w-4 h-4" />
            Copy Homepage URL
          </button>

          <button
            type="button"
            onClick={() => props.onClose?.()}
            class="panel-item flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
      </div>
    </Portal>
  );
}
