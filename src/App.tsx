import { AppShell } from '@/components/layout/AppShell';
import { IntroScreen } from '@/components/screens/IntroScreen';
import { LoadingScreen } from '@/components/screens/LoadingScreen';
import { SceneManager } from '@/world/SceneManager';
import {
  WorldTransitionController,
  WorldTransitionOverlay,
} from '@/interactions/ExplorationOverlays';
import { playUiClick } from '@/audio/uiSounds';
import { useCityStore } from '@/store/useCityStore';
import type { MouseEvent } from 'react';

export function App() {
  const reducedMotion = useCityStore((state) => state.reducedMotion);

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('button:not(:disabled), [role="button"]')) {
      playUiClick();
    }
  };

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-[#080a0f]"
      data-reduced-motion={reducedMotion ? 'true' : undefined}
      onClickCapture={handleClickCapture}
    >
      <a
        href="#primary-navigation"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-black"
      >
        Skip to navigation
      </a>

      <SceneManager />
      <WorldTransitionController />
      <LoadingScreen />
      <IntroScreen />
      <AppShell />
      <WorldTransitionOverlay />
    </div>
  );
}

export default App;
