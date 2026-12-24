import { createSignal, onMount, Show, lazy } from "solid-js";
import {
  AnalogWatch,
  CybermindWatermark,
  GoogleServices,
  HeroTitle,
  PinnedShortcuts,
  SearchBar,
  ThemeManager,
} from "./components";

const OnboardingModal = lazy(() => import("./components/common/OnboardingModal"));

export default function App() {
  const [showOnboarding, setShowOnboarding] = createSignal(false);

  onMount(() => {
    const hasOnboarded = localStorage.getItem("hasOnboarded");
    if (!hasOnboarded) {
      setShowOnboarding(true);
    }
  });

  const closeOnboarding = () => {
    localStorage.setItem("hasOnboarded", "true");
    setShowOnboarding(false);
  };

  return (
    <main class="relative min-h-screen w-full overflow-hidden text-text-primary">
      {/* Dynamic Background & Combined Theme System */}
      <ThemeManager />
      <AnalogWatch />
      <CybermindWatermark />

      {/* Modals */}
      <Show when={showOnboarding()}>
        <OnboardingModal onClose={closeOnboarding} />
      </Show>

      {/* Navigation Docks & Widgets */}
      <PinnedShortcuts />

      <div class="fixed top-6 right-6 z-20">
        <GoogleServices />
      </div>

      {/* Hero Content Section */}
      <section class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6">
        <div class="w-full max-w-3xl space-y-6 text-center">
          <HeroTitle />
          <SearchBar />
        </div>
      </section>
    </main>
  );
}