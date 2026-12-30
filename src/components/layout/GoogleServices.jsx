import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Dynamic } from "solid-js/web";
import {
  CalendarIcon,
  DocsIcon,
  DriveIcon,
  GmailIcon,
  GoogleColorIcon,
  PhotosIcon,
  YoutubeIcon,
} from "../common/Icons";
import { openUrl, readStorage, usePresence, writeStorage } from "../../features";

const SERVICES = [
  {
    name: "Gmail",
    icon: GmailIcon,
    color: "#EA4335",
    url: "https://mail.google.com/mail/u/0/#inbox",
  },
  {
    name: "YouTube",
    icon: YoutubeIcon,
    color: "#FF0000",
    url: "https://www.youtube.com/feed/subscriptions",
  },
  {
    name: "Drive",
    icon: DriveIcon,
    color: "#34A853",
    url: "https://drive.google.com/drive/my-drive",
  },
  {
    name: "Photos",
    icon: PhotosIcon,
    color: "#FBBC05",
    url: "https://photos.google.com/library",
  },
  {
    name: "Docs",
    icon: DocsIcon,
    color: "#4285F4",
    url: "https://docs.google.com/document/u/0/",
  },
  {
    name: "Calendar",
    icon: CalendarIcon,
    color: "#4285F4",
    url: "https://calendar.google.com/calendar/u/0/r/week",
  },
];

export default function GoogleServices() {
  const [open, setOpen] = createSignal(false);
  const { mounted, closing } = usePresence(open, 140);
  const [lastUsed, setLastUsed] = createSignal(
    readStorage("google:lastService", null)
  );

  let panelRef;
  let buttonRef;

  onMount(() => {
    const handleOutsideClick = (event) => {
      if (
        open() &&
        panelRef &&
        !panelRef.contains(event.target) &&
        buttonRef &&
        !buttonRef.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && open()) {
        setOpen(false);
        buttonRef?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    onCleanup(() => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    });
  });

  const openService = (service) => {
    writeStorage("google:lastService", service.name);
    setLastUsed(service.name);
    openUrl(service.url);
    setOpen(false);
  };

  const openGoogleAccount = () => {
    openUrl("https://myaccount.google.com");
    setOpen(false);
  };

  return (
    <div class="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="Google Services"
        aria-label="Google Services menu"
        aria-expanded={open()}
        aria-haspopup="menu"
        class={`glass-pill flex h-9 w-9 items-center justify-center rounded-full border text-text-secondary transition-all duration-200 hover:scale-105 hover:text-text-primary cursor-pointer ${
          open() ? "bg-primary-soft/80 text-text-primary" : ""
        }`}
      >
        <GoogleColorIcon class="w-4.5 h-4.5" />
      </button>

      <Show when={mounted()}>
        <div
          ref={panelRef}
          role="menu"
          aria-label="Google services"
          class={`glass-panel-strong absolute right-0 z-40 mt-3 w-72 rounded-3xl border p-4 text-text-primary ${
            closing() ? "animate-fade-out" : "animate-fade-in"
          }`}
        >
          <div class="mb-3 text-center text-xs font-semibold tracking-wider text-text-muted uppercase">
            Google Workspace
          </div>

          <div class="grid grid-cols-3 gap-2">
            <For each={SERVICES}>
              {(service) => {
                const isItemActive = () => lastUsed() === service.name;

                return (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openService(service)}
                    title={service.name}
                    class={`group flex flex-col items-center justify-center rounded-2xl p-3 transition-all duration-150 hover:-translate-y-0.5 cursor-pointer ${
                      isItemActive()
                        ? "panel-item-active"
                        : "hover:bg-primary-soft/70"
                    }`}
                  >
                    <Dynamic
                      component={service.icon}
                      class="w-5.5 h-5.5 transition-transform duration-150 group-hover:scale-110"
                      style={{ color: service.color }}
                    />
                    <span class="mt-1.5 text-xs font-semibold text-text-secondary group-hover:text-text-primary">
                      {service.name}
                    </span>
                  </button>
                );
              }}
            </For>
          </div>

          <div class="my-3 border-t border-white/[0.07]" />

          <button
            type="button"
            role="menuitem"
            onClick={openGoogleAccount}
            class="w-full rounded-xl py-2 text-center text-sm font-medium text-text-muted transition-colors hover:bg-primary-soft/70 hover:text-text-primary cursor-pointer"
          >
            Manage Google Account
          </button>
        </div>
      </Show>
    </div>
  );
}
