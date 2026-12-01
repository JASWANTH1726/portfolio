import { useCallback } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { DistrictId } from '@/types/portfolio';
import { useCityStore } from '@/store/useCityStore';
import { playUiClick } from '@/audio/uiSounds';

export function useInteractiveDistrict(districtId: DistrictId) {
  const beginDistrictEntry = useCityStore((state) => state.beginDistrictEntry);
  const selectDistrict = useCityStore((state) => state.selectDistrict);
  const controlMode = useCityStore((state) => state.controlMode);
  const setHoveredDistrict = useCityStore((state) => state.setHoveredDistrict);
  const activeDistrictId = useCityStore((state) => state.activeDistrictId);
  const hoveredDistrictId = useCityStore((state) => state.hoveredDistrictId);

  const onPointerOver = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setHoveredDistrict(districtId);
    },
    [districtId, setHoveredDistrict]
  );

  const onPointerOut = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      if (hoveredDistrictId === districtId) {
        setHoveredDistrict(null);
      }
    },
    [districtId, hoveredDistrictId, setHoveredDistrict]
  );

  const onClick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      playUiClick();
      if (controlMode === 'free') {
        selectDistrict(districtId);
      } else {
        beginDistrictEntry(districtId);
      }
    },
    [controlMode, districtId, beginDistrictEntry, selectDistrict]
  );

  const onDoubleClick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      selectDistrict(districtId);
    },
    [districtId, selectDistrict]
  );

  return {
    isActive: activeDistrictId === districtId,
    isHovered: hoveredDistrictId === districtId,
    handlers: {
      onPointerOver,
      onPointerOut,
      onClick,
      onDoubleClick,
    },
  };
}
