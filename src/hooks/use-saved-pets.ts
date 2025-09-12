
"use client";

import { useContext } from 'react';
import { SavedPetsContext } from '@/contexts/saved-pets-context';

export const useSavedPets = () => {
  const context = useContext(SavedPetsContext);
  if (context === undefined) {
    throw new Error('useSavedPets must be used within a SavedPetsProvider');
  }
  return context;
};
