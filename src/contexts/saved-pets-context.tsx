
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, addDoc, deleteDoc, query, where, onSnapshot, doc, Timestamp } from 'firebase/firestore';

export interface SavedPet {
    id?: string;
    userId: string;
    breedName: string;
    matchPercentage: number;
    reasoning: string;
    savedAt: Date;
}

interface SavedPetsContextType {
  savedPets: SavedPet[];
  addSavedPet: (pet: Omit<SavedPet, 'id' | 'userId' | 'savedAt'>) => Promise<void>;
  removeSavedPet: (breedName: string) => Promise<void>;
}

export const SavedPetsContext = createContext<SavedPetsContextType | undefined>(undefined);

export const SavedPetsProvider = ({ children }: { children: ReactNode }) => {
  const [savedPets, setSavedPets] = useState<SavedPet[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setSavedPets([]);
      return;
    }

    const q = query(collection(db, 'savedPets'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const userSavedPets = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                savedAt: (data.savedAt as Timestamp).toDate(),
            } as SavedPet;
        });
        // Sort on the client side
        setSavedPets(userSavedPets.sort((a, b) => b.savedAt.getTime() - a.savedAt.getTime()));
    });

    return () => unsubscribe();
  }, [user]);

  const addSavedPet = async (pet: Omit<SavedPet, 'id' | 'userId' | 'savedAt'>) => {
    if (!user) return;
    await addDoc(collection(db, 'savedPets'), {
        ...pet,
        userId: user.uid,
        savedAt: new Date(),
    });
  };

  const removeSavedPet = async (breedName: string) => {
    const petToRemove = savedPets.find(p => p.breedName === breedName);
    if (petToRemove && petToRemove.id) {
        await deleteDoc(doc(db, 'savedPets', petToRemove.id));
    }
  };
  
  const value = { savedPets, addSavedPet, removeSavedPet };

  return <SavedPetsContext.Provider value={value}>{children}</SavedPetsContext.Provider>;
};
