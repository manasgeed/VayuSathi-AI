// ============================================================
// src/components/household/OnboardingModal.tsx
// Accessible household profile customization modal container
// ============================================================

'use client';

import React from 'react';
import { HouseholdProfile } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { OnboardingModalForm } from './OnboardingModalForm';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: HouseholdProfile;
  onSaveProfile: (updated: HouseholdProfile) => void;
  onResetDefault: () => void;
  t: Translations;
}

/**
 * Household profile customization modal dialog.
 */
export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSaveProfile,
  onResetDefault,
  t,
}) => {
  if (!isOpen) return null;

  return (
    <OnboardingModalForm
      key={`${currentProfile.id}-${currentProfile.updatedAt}`}
      onClose={onClose}
      currentProfile={currentProfile}
      onSaveProfile={onSaveProfile}
      onResetDefault={onResetDefault}
      t={t}
    />
  );
};
