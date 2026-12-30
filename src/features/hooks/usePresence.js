import { createEffect, createSignal, onCleanup, untrack } from "solid-js";

/**
 * Delays unmounting slightly so CSS exit animations can finish cleanly.
 */
export default function usePresence(isOpen, exitDurationMs = 140) {
  const [mounted, setMounted] = createSignal(Boolean(isOpen()));
  const [closing, setClosing] = createSignal(false);

  createEffect(() => {
    const open = Boolean(isOpen());
    if (open) {
      setClosing(false);
      setMounted(true);
      return;
    }

    if (untrack(mounted)) {
      setClosing(true);
      const timer = setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, exitDurationMs);
      onCleanup(() => clearTimeout(timer));
    }
  });

  return { mounted, closing };
}
