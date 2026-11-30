import { useCallback } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { DistrictId } from '@/types/portfolio';
import { useCityStore } from '@/store/useCityStore';
import { playUiClick } from '@/audio/uiSounds';

export function useInteractiveDistrict(districtId: DistrictId) {
  const beginDistrictEntry = useCityStore((state) => state.beginDistrictEntry);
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
      beginDistrictEntry(districtId);
    },
    [districtId, beginDistrictEntry]
  );

  return {
    isActive: activeDistrictId === districtId,
    isHovered: hoveredDistrictId === districtId,
    handlers: {
      onPointerOver,
      onPointerOut,
      onClick,
    },
  };
}
