import { useEffect } from 'react';
import { useCityStore } from '@/store/useCityStore';

/**
 * Coordinates pointer cursor state and global keyboard shortcuts for the 3D city.
 * WASD/arrow/Shift/E/F movement keys are handled inside CharacterController.
 */
export function InteractionManager() {
  const hoveredDistrictId = useCityStore((state) => state.hoveredDistrictId);
  const hoveredObjectId = useCityStore((state) => state.hoveredObjectId);
  const isDrawerOpen      = useCityStore((state) => state.isDrawerOpen);
  const isMobileMenuOpen  = useCityStore((state) => state.isMobileMenuOpen);
  const isMapOpen         = useCityStore((state) => state.isMapOpen);
  const isPaused          = useCityStore((state) => state.isPaused);
  const worldLocation     = useCityStore((state) => state.worldLocation);
  const isGuidedTourActive = useCityStore((state) => state.isGuidedTourActive);
  const activeObjectNotice = useCityStore((state) => state.activeObjectNotice);
  const closePanel        = useCityStore((state) => state.closePanel);
  const setMobileMenuOpen = useCityStore((state) => state.setMobileMenuOpen);
  const setMapOpen        = useCityStore((state) => state.setMapOpen);
  const setPaused         = useCityStore((state) => state.setPaused);
  const closeObjectNotice = useCityStore((state) => state.closeObjectNotice);
  const stopGuidedTour    = useCityStore((state) => state.stopGuidedTour);
  const requestReturnToCity = useCityStore((state) => state.requestReturnToCity);

  useEffect(() => {
    document.body.style.cursor =
      hoveredDistrictId || hoveredObjectId ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredDistrictId, hoveredObjectId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest('input, textarea, select, [contenteditable="true"]'))
      ) {
        return;
      }

      if (event.code === 'KeyM' && !event.repeat) {
        setMapOpen(!isMapOpen);
        return;
      }
      if (event.code === 'KeyP' && !event.repeat) {
        setPaused(!isPaused);
        return;
      }
      if (event.key !== 'Escape') return;

      if (isMobileMenuOpen) setMobileMenuOpen(false);
      else if (activeObjectNotice) closeObjectNotice();
      else if (isMapOpen) setMapOpen(false);
      else if (isDrawerOpen) closePanel();
      else if (isPaused) setPaused(false);
      else if (isGuidedTourActive) stopGuidedTour();
      else if (worldLocation === 'interior') requestReturnToCity();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeObjectNotice,
    closeObjectNotice,
    closePanel,
    isDrawerOpen,
    isGuidedTourActive,
    isMapOpen,
    isMobileMenuOpen,
    isPaused,
    requestReturnToCity,
    setMapOpen,
    setMobileMenuOpen,
    setPaused,
    stopGuidedTour,
    worldLocation,
  ]);

  return null;
}
