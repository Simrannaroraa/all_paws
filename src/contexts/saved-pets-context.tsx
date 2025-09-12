
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';

export interface SavedPet {
    breedName: string;
    matchPercentage: number;
    reasoning: string;
    savedAt: Date;
}

interface SavedPetsContextType {
  savedPets: SavedPet[];
  addSavedPet: (pet: SavedPet) => void;
  removeSavedPet: (breedName: string) => void;
}

export const SavedPetsContext = createContext<SavedPetsContextType | undefined>(undefined);

export const SavedPetsProvider = ({ children }: { children: ReactNode }) => {
  const [savedPets, setSavedPets] = useState<SavedPet[]>([]);

  useEffect(() => {
    try {
      const storedPets = localStorage.getItem('all-paws-saved-pets');
      if (storedPets) {
        const parsedPets = JSON.parse(storedPets).map((p: any) => ({
            ...p,
            savedAt: new Date(p.savedAt)
        }));
        setSavedPets(parsedPets);
      }
    } catch (error) {
      console.error("Failed to parse saved pets from localStorage", error);
      localStorage.removeItem('all-paws-saved-pets');
    }
  }, []);

  useEffect(() => {
    try {
        localStorage.setItem('all-paws-saved-pets', JSON.stringify(savedPets));
    } catch (error) {
        console.error("Failed to save pets to localStorage", error);
    }
  }, [savedPets]);

  const addSavedPet = (pet: SavedPet) => {
    setSavedPets(prev => [...prev, pet]);
  };

  const removeSavedPet = (breedName: string) => {
    setSavedPets(savedPets.filter(p => p.breedName !== breedName));
  };
  
  const value = { savedPets, addSavedPet, removeSavedPet };

  return <SavedPetsContext.Provider value={value}>{children}</SavedPetsContext.Provider>;
};
