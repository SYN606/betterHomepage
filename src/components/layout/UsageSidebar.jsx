import { createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import {
  BarChartIcon,
  ExternalLinkIcon,
  RefreshIcon,
  TrashIcon,
  XIcon,
} from "../common/Icons";
import {
  clearUsageHistory,
  formatDuration,
  getExtensionUrl,
  ignoreUsageDomain,
  loadUsageData,
  openUrl,
  summarizeUsage,
  unignoreUsageDomain,
  usePresence,
} from "../../features";

function UsageDashboardContent(props) {
  const [stats, setStats] = createSignal({});
  const [ignored, setIgnored] = createSignal([]);
  const [loading, setLoading] = createSignal(false);
  const [confirmClear, setConfirmClear] = createSignal(false);

  const summary = createMemo(() =>
    summarizeUsage(stats(), { days: 7, ignored: ignored() })
  );

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await loadUsageData();
      setStats(data.stats);
      setIgnored(data.ignored);
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    refresh();
  });

  const handleIgnore = async (domain) => {
    const next = await ignoreUsageDomain(domain);
    setIgnored(next);
  };

  const handleUnignore = async (domain) => {
    const next = await unignoreUsageDomain(domain);
    setIgnored(next);
  };

  const handleClear = async () => {
    if (!confirmClear()) {
      setConfirmClear(true);
      return;
    }
    await clearUsageHistory();
    setStats({});
    setConfirmClear(false);
  };

  return (
    <div class="flex h-full flex-col gap-5 text-left text-text-primary">
      {/* Header */}
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <BarChartIcon class="h-4.5 w-4.5" style={{ color: "var(--color-rose-gold)" }} />
          <h2
            id="usage-dashboard-title"
            class="text-base font-semibold tracking-tight text-text-primary"
          >
            Website Usage
          </h2>
        </div>

        <div class="flex items-center gap-1">
          <button
            type="button"
            onClick={refresh}
            title="Refresh usage stats"
            aria-label="Refresh usage stats"
            class="rounded-full p-1.5 text-text-muted transition-colors hover:bg-primary-soft/70 hover:text-text-primary cursor-pointer"
          >
            <RefreshIcon class={`h-3.5 w-3.5 ${loading() ? "animate-spin" : ""}`} />
          </button>

          <Show when={!props.fullPage}>
            <button
              type="button"
              onClick={() => {
                openUrl(getExtensionUrl("index.html?view=usage"));
                props.onClose?.();
              }}
              title="Open in new tab"
              aria-label="Open usage dashboard in new tab"
              class="rounded-full p-1.5 text-text-muted transition-colors hover:bg-primary-soft/70 hover:text-text-primary cursor-pointer"
            >
              <ExternalLinkIcon class="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => props.onClose?.()}
              aria-label="Close usage sidebar"
              class="rounded-full p-1.5 text-text-muted transition-colors hover:bg-primary-soft/70 hover:text-text-primary cursor-pointer"
            >
              <XIcon class="h-4 w-4" />
            </button>
          </Show>
        </div>
      </div>

      {/* Summary Cards */}
      <div class="grid grid-cols-2 gap-2.5">
        <div class="panel-item rounded-2xl p-3.5">
          <span class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Today
          </span>
          <span class="mt-1 block font-mono text-2xl font-semibold text-text-primary">
            {formatDuration(summary().todayTotal)}
          </span>
        </div>

        <div class="panel-item rounded-2xl p-3.5">
          <span class="block text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            7-Day Total
          </span>
          <span class="mt-1 block font-mono text-2xl font-semibold text-text-primary">
            {formatDuration(summary().weekTotal)}
          </span>
        </div>
      </div>

      {/* 7-Day Activity Bars */}
      <div class="panel-item rounded-2xl p-3.5">
        <span class="mb-3 block text-[11px] font-semibold tracking-wider text-text-muted uppercase">
          Last 7 Days
        </span>
        <div class="grid grid-cols-7 items-end gap-2 h-24">
          <For each={summary().dailyTotals}>
            {(day) => {
              const heightPct = () => {
                if (!summary().maxDailySeconds || !day.seconds) return 6;
                return Math.max(10, Math.round((day.seconds / summary().maxDailySeconds) * 100));
              };
              return (
                <div
                  class="flex h-full flex-col items-center justify-end gap-1.5"
                  title={`${day.key}: ${formatDuration(day.seconds)}`}
                >
                  <div class="flex w-full flex-1 items-end justify-center">
                    <div
                      class={`w-full max-w-5 rounded-t-md transition-all duration-300 ${
                        day.isToday ? "bg-primary" : "bg-primary/40"
                      }`}
                      style={{ height: `${heightPct()}%` }}
                    />
                  </div>
                  <span
                    class={`text-[10px] font-mono ${
                      day.isToday ? "font-semibold text-text-primary" : "text-text-muted"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            }}
          </For>
        </div>
      </div>

      {/* Today's Websites */}
      <div class="flex min-h-0 flex-1 flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Today&apos;s Websites ({summary().todaySites.length})
          </span>
          <span class="text-[11px] text-text-muted">Local only</span>
        </div>

        <div
          style={{ "overscroll-behavior": "contain" }}
          class="no-scrollbar flex-1 space-y-2 overflow-y-auto pr-0.5"
        >
          <Show
            when={summary().todaySites.length > 0}
            fallback={
              <div class="panel-item rounded-2xl p-5 text-center text-xs leading-relaxed text-text-muted">
                No website activity recorded today yet. Browse normally and open this sidebar anytime to view your local stats.
              </div>
            }
          >
            <For each={summary().todaySites}>
              {(site) => (
                <div class="panel-item group rounded-xl px-3 py-2.5">
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="truncate font-medium text-text-primary">
                      {site.domain}
                    </span>
                    <div class="flex items-center gap-2 shrink-0">
                      <span class="font-mono font-semibold text-text-secondary">
                        {formatDuration(site.seconds)}
                      </span>
                      <span class="font-mono text-[11px] text-text-muted">
                        {site.share}%
                      </span>
                      <button
                        type="button"
                        onClick={() => handleIgnore(site.domain)}
                        title={`Hide ${site.domain}`}
                        aria-label={`Hide ${site.domain}`}
                        class="opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 text-text-muted hover:text-text-primary cursor-pointer"
                      >
                        <XIcon class="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div class="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      class="h-full rounded-full bg-primary/80 transition-all duration-300"
                      style={{ width: `${site.barWidth}%` }}
                    />
                  </div>
                </div>
              )}
            </For>
          </Show>
        </div>
      </div>

      {/* Ignored Domains & Clear History */}
      <div class="space-y-2.5 border-t border-white/[0.07] pt-3">
        <Show when={ignored().length > 0}>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] text-text-muted">Hidden:</span>
            <For each={ignored()}>
              {(domain) => (
                <button
                  type="button"
                  onClick={() => handleUnignore(domain)}
                  title={`Restore ${domain}`}
                  class="panel-item flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-text-secondary hover:text-text-primary cursor-pointer"
                >
                  <span>{domain}</span>
                  <XIcon class="h-2.5 w-2.5" />
                </button>
              )}
            </For>
          </div>
        </Show>

        <div class="flex items-center justify-between gap-2">
          <Show when={props.fullPage}>
            <a
              href={getExtensionUrl("index.html")}
              class="panel-item rounded-xl px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              Back to Homepage
            </a>
          </Show>

          <button
            type="button"
            onClick={handleClear}
            onBlur={() => setConfirmClear(false)}
            class={`ml-auto flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              confirmClear()
                ? "bg-danger/20 text-danger"
                : "panel-item text-text-muted hover:text-danger"
            }`}
          >
            <TrashIcon class="h-3.5 w-3.5" />
            <span>{confirmClear() ? "Click again to confirm" : "Clear History"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UsageSidebar(props) {
  const [open, setOpen] = createSignal(false);
  const { mounted, closing } = usePresence(open, 140);

  let triggerRef;

  const closeSidebar = () => {
    setOpen(false);
    triggerRef?.focus();
  };

  onMount(() => {
    if (props.fullPage) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && open()) {
        closeSidebar();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(() => document.removeEventListener("keydown", handleKeyDown));
  });

  if (props.fullPage) {
    return (
      <div class="relative z-10 mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-10">
        <div class="glass-modal rounded-3xl border p-6">
          <UsageDashboardContent fullPage />
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open() ? closeSidebar() : setOpen(true))}
        title="Website Usage Dashboard"
        aria-label="Open website usage sidebar"
        aria-expanded={open()}
        aria-haspopup="dialog"
        class={`glass-pill flex h-9 w-9 items-center justify-center rounded-full border text-text-secondary transition-all duration-200 hover:scale-105 hover:text-text-primary cursor-pointer ${
          open() ? "bg-primary-soft/80 text-text-primary" : ""
        }`}
      >
        <BarChartIcon class="h-4 w-4" />
      </button>

      <Show when={mounted()}>
        <Portal>
          <div
            class={`fixed inset-0 z-50 flex justify-start bg-black/58 p-3 ${
              closing() ? "animate-backdrop-out" : "animate-backdrop-in"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="usage-dashboard-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeSidebar();
            }}
          >
            <aside
              class={`glass-modal h-full w-full max-w-md rounded-3xl border p-5 ${
                closing() ? "animate-fade-out" : "animate-fade-in"
              }`}
            >
              <UsageDashboardContent onClose={closeSidebar} />
            </aside>
          </div>
        </Portal>
      </Show>
    </>
  );
}
