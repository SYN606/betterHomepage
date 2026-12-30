import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";
import {
  bgMode,
  backgroundUrl,
  setBackgroundUrl,
  hydrateUploadedWallpaper,
  fetchRandomWallpaper,
  readStorage,
} from "../../features";

/**
 * Renders the dual-layer crossfading wallpaper backdrop & vignette.
 * User-facing controls live in the top-left SettingsMenu.
 */
export default function ThemeManager() {
  const [layerUrl, setLayerUrl] = createSignal("");
  const [nextUrl, setNextUrl] = createSignal("");
  const [nextLoaded, setNextLoaded] = createSignal(false);

  createEffect(() => {
    const target = backgroundUrl();
    if (!target) {
      setLayerUrl("");
      setNextUrl("");
      setNextLoaded(false);
      return;
    }

    if (!layerUrl()) {
      setLayerUrl(target);
      return;
    }

    if (target === layerUrl()) return;

    let cancelled = false;
    let transitionTimer = null;
    setNextLoaded(false);
    setNextUrl(target);

    const img = new window.Image();
    img.onload = () => {
      if (cancelled) return;
      setNextLoaded(true);
      transitionTimer = setTimeout(() => {
        if (cancelled) return;
        setLayerUrl(target);
        setNextUrl("");
        setNextLoaded(false);
      }, 650);
    };
    img.onerror = () => {
      if (cancelled) return;
      setLayerUrl(target);
      setNextUrl("");
      setNextLoaded(false);
    };
    img.src = target;

    onCleanup(() => {
      cancelled = true;
      if (transitionTimer !== null) clearTimeout(transitionTimer);
    });
  });

  onMount(() => {
    hydrateUploadedWallpaper();
  });

  // Auto-refresh remote wallpaper when cache is empty or expired (deduplicated)
  createEffect(() => {
    if (bgMode() !== "wallpaper") return;

    const savedProvider = readStorage("bgProvider", "picsum");
    if (savedProvider === "upload") return;

    const savedBg = readStorage("bgImage", "");
    const savedTime = Number(readStorage("bgTimestamp", "0"));
    if (savedBg) setBackgroundUrl(savedBg);

    const refreshInterval = 30 * 60 * 1000;
    if (!savedBg || !savedTime || Date.now() - savedTime >= refreshInterval) {
      fetchRandomWallpaper();
    }
  });

  return (
    <Show when={bgMode() === "wallpaper" && (layerUrl() || nextUrl())}>
      <div
        aria-hidden="true"
        class="fixed inset-0 -z-10 bg-cover bg-center"
        style={{
          "background-image": layerUrl() ? `url("${layerUrl()}")` : undefined,
        }}
      />
      <Show when={nextUrl()}>
        <div
          aria-hidden="true"
          class={`fixed inset-0 -z-10 bg-cover bg-center transition-opacity duration-600 ${
            nextLoaded() ? "opacity-100" : "opacity-0"
          }`}
          style={{ "background-image": `url("${nextUrl()}")` }}
        />
      </Show>
      <div aria-hidden="true" class="wallpaper-vignette fixed inset-0 -z-10" />
    </Show>
  );
}
