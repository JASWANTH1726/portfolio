import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppPhase,
  DistrictId,
  PortfolioSectionId,
  Vector3Tuple,
} from '@/types/portfolio';
import { CITY_DISTRICTS } from '@/data/districts';
import { findCityPath, getDistrictEntrancePosition } from '@/player/pathfinding';

export type MovementDirection = 'forward' | 'backward' | 'left' | 'right';
export type TransitionStatus = 'idle' | 'entering' | 'exiting' | 'revealing';
export type GraphicsQuality = 'balanced' | 'performance';

export interface ObjectNotice {
  id: string;
  title: string;
  description: string;
  section?: PortfolioSectionId;
}

interface CityState {
  phase: AppPhase;
  activeDistrictId: DistrictId;
  hoveredDistrictId: DistrictId | null;
  hoveredObjectId: string | null;
  activePanel: PortfolioSectionId | null;
  selectedProjectId: string;
  isDrawerOpen: boolean;
  isMobileMenuOpen: boolean;
  isMapOpen: boolean;
  isPaused: boolean;
  isGuidedTourActive: boolean;
  guidedTourIndex: number;
  reducedMotion: boolean;
  graphicsQuality: GraphicsQuality;
  soundEnabled: boolean;
  worldLocation: 'city' | 'interior';
  insideDistrictId: DistrictId | null;
  entryPendingDistrictId: DistrictId | null;
  transitionStatus: TransitionStatus;
  cameraView: 'follow' | 'focus';
  streetlightsOn: boolean;
  discoveredDistrictIds: DistrictId[];
  discoveryPoints: number;
  collectedItemIds: string[];
  activeObjectNotice: ObjectNotice | null;
  touchMovement: Record<MovementDirection, boolean>;
  playerPosition: Vector3Tuple;
  playerRotation: number;
  playerAnimState: 'idle' | 'walk' | 'run' | 'turn' | 'lookAround' | 'interact' | 'wave';
  controlMode: 'character' | 'free';
  destinationPath: Vector3Tuple[];

  setPhase: (phase: AppPhase) => void;
  setSelectedProjectId: (projectId: string) => void;
  enterCity: () => void;
  selectDistrict: (districtId: DistrictId, openDossier?: boolean) => void;
  beginDistrictEntry: (districtId: DistrictId) => void;
  completeDistrictEntry: (districtId: DistrictId) => void;
  requestReturnToCity: () => void;
  completeReturnToCity: () => void;
  finishTransition: () => void;
  setHoveredDistrict: (districtId: DistrictId | null) => void;
  setHoveredObject: (objectId: string | null) => void;
  openPanel: (section: PortfolioSectionId) => void;
  closePanel: () => void;
  setMobileMenuOpen: (isOpen: boolean) => void;
  toggleMap: () => void;
  setMapOpen: (isOpen: boolean) => void;
  togglePause: () => void;
  setPaused: (isPaused: boolean) => void;
  startGuidedTour: () => void;
  advanceGuidedTour: () => void;
  stopGuidedTour: () => void;
  setReducedMotion: (enabled: boolean) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleStreetlights: () => void;
  showObjectNotice: (notice: ObjectNotice) => void;
  closeObjectNotice: () => void;
  collectTechnologyItem: (id: string, title: string) => void;
  setTouchMovement: (direction: MovementDirection, pressed: boolean) => void;
  setTouchMovementState: (movement: Record<MovementDirection, boolean>) => void;
  clearTouchMovement: () => void;
  setCameraView: (view: 'follow' | 'focus') => void;
  setControlMode: (mode: 'character' | 'free') => void;
  setDestinationPath: (path: Vector3Tuple[]) => void;
  clearDestinationPath: () => void;
  navigateToDistrict: (districtId: DistrictId) => void;
  setPlayerPosition: (position: Vector3Tuple) => void;
  setPlayerRotation: (rotation: number) => void;
  setPlayerAnimState: (
    animState: CityState['playerAnimState']
  ) => void;
}

const EMPTY_TOUCH_MOVEMENT: Record<MovementDirection, boolean> = {
  forward: false,
  backward: false,
  left: false,
  right: false,
};

const addDiscoveredDistrict = (
  state: CityState,
  districtId: DistrictId
): Pick<CityState, 'discoveredDistrictIds' | 'discoveryPoints'> => {
  if (state.discoveredDistrictIds.includes(districtId)) {
    return {
      discoveredDistrictIds: state.discoveredDistrictIds,
      discoveryPoints: state.discoveryPoints,
    };
  }

  return {
    discoveredDistrictIds: [...state.discoveredDistrictIds, districtId],
    discoveryPoints: state.discoveryPoints + 10,
  };
};

export const useCityStore = create<CityState>()(
  persist(
    (set, get) => ({
      phase: 'loading',
      activeDistrictId: 'central-plaza',
      hoveredDistrictId: null,
      hoveredObjectId: null,
      activePanel: null,
      selectedProjectId: 'student-link-manager',
      isDrawerOpen: false,
      isMobileMenuOpen: false,
      isMapOpen: false,
      isPaused: false,
      isGuidedTourActive: false,
      guidedTourIndex: 0,
      reducedMotion:
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      graphicsQuality: 'balanced',
      soundEnabled: false,
      worldLocation: 'city',
      insideDistrictId: null,
      entryPendingDistrictId: null,
      transitionStatus: 'idle',
      cameraView: 'follow',
      streetlightsOn: true,
      discoveredDistrictIds: [],
      discoveryPoints: 0,
      collectedItemIds: [],
      activeObjectNotice: null,
      touchMovement: { ...EMPTY_TOUCH_MOVEMENT },
      playerPosition: [0, 0, 4.5],
      playerRotation: 0,
      playerAnimState: 'idle',
      controlMode: 'character',
      destinationPath: [],

      setPhase: (phase) =>
        set({
          phase,
          isMapOpen: false,
          isPaused: false,
          isDrawerOpen: false,
          isMobileMenuOpen: false,
        }),
      setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),

      enterCity: () =>
        set((state) => ({
          phase: 'exploring',
          activeDistrictId: 'central-plaza',
          worldLocation: 'city',
          insideDistrictId: null,
          entryPendingDistrictId: null,
          transitionStatus: 'idle',
          cameraView: 'focus',
          isDrawerOpen: false,
          activePanel: null,
          isMapOpen: false,
          isPaused: false,
          ...addDiscoveredDistrict(state, 'central-plaza'),
        })),

      selectDistrict: (districtId, openDossier = false) =>
        set((state) => ({
          activeDistrictId: districtId,
          cameraView: 'focus',
          transitionStatus:
            state.worldLocation === 'interior' ? 'exiting' : state.transitionStatus,
          isMobileMenuOpen: false,
          isMapOpen: false,
          isGuidedTourActive: false,
          isDrawerOpen: openDossier,
          activePanel: openDossier
            ? CITY_DISTRICTS.find((item) => item.id === districtId)?.mappedSection ??
              state.activePanel
            : state.activePanel,
          ...addDiscoveredDistrict(state, districtId),
        })),

      beginDistrictEntry: (districtId) =>
        set((state) => {
          if (
            state.phase !== 'exploring' ||
            state.isPaused ||
            state.worldLocation !== 'city' ||
            state.transitionStatus !== 'idle'
          ) {
            return state;
          }

          return {
            activeDistrictId: districtId,
            entryPendingDistrictId: districtId,
            transitionStatus: 'entering',
            destinationPath: [],
            cameraView: 'focus',
            isDrawerOpen: false,
            isMapOpen: false,
            isGuidedTourActive: false,
            activeObjectNotice: null,
            hoveredDistrictId: null,
            hoveredObjectId: null,
          };
        }),

      completeDistrictEntry: (districtId) =>
        set((state) => {
          if (state.entryPendingDistrictId !== districtId) return state;
          return {
            worldLocation: 'interior',
            insideDistrictId: districtId,
            entryPendingDistrictId: null,
            transitionStatus: 'revealing',
            hoveredDistrictId: null,
            hoveredObjectId: null,
            ...addDiscoveredDistrict(state, districtId),
          };
        }),

      requestReturnToCity: () =>
        set((state) => {
          if (
            state.worldLocation !== 'interior' ||
            !['idle', 'revealing'].includes(state.transitionStatus)
          ) {
            return state;
          }
          return {
            transitionStatus: 'exiting',
            isDrawerOpen: false,
            activePanel: null,
            isMapOpen: false,
          };
        }),

      completeReturnToCity: () =>
        set((state) => {
          if (state.transitionStatus !== 'exiting') return state;
          return {
            worldLocation: 'city',
            insideDistrictId: null,
            transitionStatus: 'revealing',
            cameraView: 'focus',
            hoveredDistrictId: null,
            hoveredObjectId: null,
          };
        }),

      finishTransition: () =>
        set((state) =>
          state.transitionStatus === 'revealing'
            ? { transitionStatus: 'idle' }
            : state
        ),

      setHoveredDistrict: (hoveredDistrictId) => set({ hoveredDistrictId }),
      setHoveredObject: (hoveredObjectId) => set({ hoveredObjectId }),

      openPanel: (section) =>
        set({
          activePanel: section,
          isDrawerOpen: true,
          isMobileMenuOpen: false,
          isMapOpen: false,
          activeObjectNotice: null,
        }),

      closePanel: () => set({ isDrawerOpen: false }),
      setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),
      toggleMap: () => set((state) => ({ isMapOpen: !state.isMapOpen })),
      setMapOpen: (isMapOpen) => set({ isMapOpen }),
      togglePause: () =>
        set((state) => {
          const isPaused = !state.isPaused;
          return {
            isPaused,
            isMapOpen: false,
            isMobileMenuOpen: false,
            touchMovement: isPaused ? { ...EMPTY_TOUCH_MOVEMENT } : state.touchMovement,
          };
        }),
      setPaused: (isPaused) =>
        set({
          isPaused,
          touchMovement: isPaused ? { ...EMPTY_TOUCH_MOVEMENT } : get().touchMovement,
        }),

      startGuidedTour: () =>
        set((state) => ({
          activeDistrictId: CITY_DISTRICTS[0].id,
          guidedTourIndex: 0,
          isGuidedTourActive: true,
          cameraView: 'focus',
          transitionStatus:
            state.worldLocation === 'interior' ? 'exiting' : state.transitionStatus,
          isDrawerOpen: false,
          isMapOpen: false,
          ...addDiscoveredDistrict(state, CITY_DISTRICTS[0].id),
        })),

      advanceGuidedTour: () =>
        set((state) => {
          if (!state.isGuidedTourActive) return state;
          const nextIndex = state.guidedTourIndex + 1;
          if (nextIndex >= CITY_DISTRICTS.length) {
            return { isGuidedTourActive: false };
          }
          const nextDistrict = CITY_DISTRICTS[nextIndex];
          return {
            activeDistrictId: nextDistrict.id,
            guidedTourIndex: nextIndex,
            cameraView: 'focus',
            ...addDiscoveredDistrict(state, nextDistrict.id),
          };
        }),

      stopGuidedTour: () => set({ isGuidedTourActive: false }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),

      toggleStreetlights: () =>
        set((state) => {
          const streetlightsOn = !state.streetlightsOn;
          return {
            streetlightsOn,
            activeObjectNotice: {
              id: 'streetlights',
              title: streetlightsOn ? 'Streetlights enabled' : 'Streetlights dimmed',
              description: streetlightsOn
                ? 'The boulevard lighting network is active.'
                : 'The boulevard lighting network is in low-power mode.',
            },
          };
        }),

      showObjectNotice: (activeObjectNotice) => set({ activeObjectNotice }),
      closeObjectNotice: () => set({ activeObjectNotice: null }),

      collectTechnologyItem: (id, title) =>
        set((state) => {
          if (state.collectedItemIds.includes(id)) {
            return {
              activeObjectNotice: {
                id,
                title: `${title} already collected`,
                description: 'This technology artifact is already in your collection.',
              },
            };
          }
          return {
            collectedItemIds: [...state.collectedItemIds, id],
            discoveryPoints: state.discoveryPoints + 25,
            activeObjectNotice: {
              id,
              title: `${title} collected`,
              description: 'You earned 25 discovery points for this technology artifact.',
            },
          };
        }),

      setTouchMovement: (direction, pressed) =>
        set((state) => ({
          touchMovement: { ...state.touchMovement, [direction]: pressed },
        })),
      setTouchMovementState: (touchMovement) => set({ touchMovement }),
      clearTouchMovement: () =>
        set({ touchMovement: { ...EMPTY_TOUCH_MOVEMENT } }),
      setCameraView: (cameraView) => set({ cameraView }),
      setControlMode: (controlMode) =>
        set({
          controlMode,
          cameraView: controlMode === 'character' ? 'follow' : 'focus',
          destinationPath: [],
        }),
      setDestinationPath: (destinationPath) => set({ destinationPath }),
      clearDestinationPath: () => set({ destinationPath: [] }),
      navigateToDistrict: (districtId) =>
        set((state) => ({
          activeDistrictId: districtId,
          cameraView: 'focus',
          controlMode: 'character',
          destinationPath: findCityPath(
            state.playerPosition,
            getDistrictEntrancePosition(districtId)
          ) ?? [],
          isMapOpen: false,
          isGuidedTourActive: false,
          isDrawerOpen: false,
          activePanel: null,
          ...addDiscoveredDistrict(state, districtId),
        })),
      setPlayerPosition: (playerPosition) => set({ playerPosition }),
      setPlayerRotation: (playerRotation) => set({ playerRotation }),
      setPlayerAnimState: (playerAnimState) => set({ playerAnimState }),
    }),
    {
      name: 'developer-city-progress-v1',
      partialize: (state) => ({
        reducedMotion: state.reducedMotion,
        graphicsQuality: state.graphicsQuality,
        soundEnabled: state.soundEnabled,
        streetlightsOn: state.streetlightsOn,
        discoveredDistrictIds: state.discoveredDistrictIds,
        discoveryPoints: state.discoveryPoints,
        collectedItemIds: state.collectedItemIds,
      }),
    }
  )
);
