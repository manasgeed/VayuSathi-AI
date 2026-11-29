// ============================================================
// src/components/commute/CommuteModeIcon.tsx
// Visual icon switcher for urban transport modes
// ============================================================

'use client';

import React, { memo } from 'react';
import { CommuteMode } from '@/lib/store/household';
import { Bike, Bus, Car, Footprints, Laptop, Train, Users } from 'lucide-react';

interface CommuteModeIconProps {
  mode: CommuteMode;
  className?: string;
}

/**
 * Declarative icon selector for urban commute travel modes.
 */
export const CommuteModeIcon: React.FC<CommuteModeIconProps> = memo(function CommuteModeIcon({
  mode,
  className = 'w-5 h-5',
}) {
  switch (mode) {
    case 'car':
      return <Car className={className} />;
    case 'twoWheeler':
      return <Bike className={className} />;
    case 'metro':
      return <Train className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'carpool':
      return <Users className={className} />;
    case 'walkCycle':
      return <Footprints className={className} />;
    case 'wfh':
      return <Laptop className={className} />;
  }
});
