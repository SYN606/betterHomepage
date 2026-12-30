import { createSignal, lazy, onMount, Show, Suspense } from "solid-js";
import {
  AnalogWatch,
  CybermindWatermark,
  GoogleServices,
  HeroTitle,
  PinnedShortcuts,
  SakuraBackdrop,
  SearchBar,
  SettingsMenu,
  ThemeManager,
  UsageSidebar,
} from "./components";
import { readStorage, writeStorage } from "./features";

const OnboardingModal = lazy(() => import("./components/common/OnboardingModal"));

export default function App() {
  const [showOnboarding, setShowOnboarding] = createSignal(false);

  onMount(() => {
    if (!readStorage("hasOnboarded")) {
      setShowOnboarding(true);
    }
  });

  const closeOnboarding = () => {
    writeStorage("hasOnboarded", "true");
    setShowOnboarding(false);
  };

  const isUsagePage =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("view") === "usage";

  return (
    <main class="relative min-h-screen w-full overflow-x-hidden text-text-primary">
      {/* Dynamic Background: Sakura Artwork + Optional Watch Dial + Wallpapers */}
      <ThemeManager />
      <SakuraBackdrop />
      <AnalogWatch />
      <CybermindWatermark />

      <Show
        when={!isUsagePage}
        fallback={<UsageSidebar fullPage />}
      >
        {/* Modals */}
        <Show when={showOnboarding()}>
          <Suspense fallback={null}>
            <OnboardingModal onClose={closeOnboarding} />
          </Suspense>
        </Show>

        {/* Top Corner Symmetry: Settings + Usage (Left) & Google Services (Right) */}
        <div class="animate-enter-delay-2 fixed top-6 left-6 z-30 flex items-center gap-2">
          <SettingsMenu onOpenSetup={() => setShowOnboarding(true)} />
          <UsageSidebar />
        </div>

        <div class="animate-enter-delay-2 fixed top-6 right-6 z-30">
          <GoogleServices />
        </div>

        {/* Navigation Dock */}
        <PinnedShortcuts />

        {/* Central Clock & Minimal Search Experience */}
        <section class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16 max-sm:pb-36">
          <div class="flex w-full max-w-3xl flex-col items-center space-y-6 text-center">
            <HeroTitle />
            <SearchBar />
          </div>
        </section>
      </Show>
    </main>
  );
}
