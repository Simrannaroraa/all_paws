
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, addDoc, deleteDoc, query, onSnapshot, doc, Timestamp, serverTimestamp } from 'firebase/firestore';

export interface SavedPet {
    id?: string;
    breedName: string;
    matchPercentage: number;
    reasoning: string;
    savedAt: Date;
}

interface SavedPetsContextType {
  savedPets: SavedPet[];
  addSavedPet: (pet: Omit<SavedPet, 'id' | 'savedAt'>) => Promise<void>;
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

    const savedPetsColRef = collection(db, 'users', user.uid, 'savedPets');
    const q = query(savedPetsColRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const userSavedPets = snapshot.docs
          .map(doc => {
            const data = doc.data();
            // Ensure savedAt exists and is a Timestamp before converting
            if (data.savedAt instanceof Timestamp) {
                return {
                    id: doc.id,
                    ...data,
                    savedAt: data.savedAt.toDate(),
                } as SavedPet;
            }
            return null; // Return null for items that don't have a valid timestamp yet
        })
        .filter((pet): pet is SavedPet => pet !== null); // Filter out the null items

        setSavedPets(userSavedPets);
    }, (error) => {
        console.error("Error fetching saved pets:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const addSavedPet = async (pet: Omit<SavedPet, 'id' | 'savedAt'>) => {
    if (!user) return;
    
    const savedPetsColRef = collection(db, 'users', user.uid, 'savedPets');
    await addDoc(savedPetsColRef, {
        ...pet,
        savedAt: serverTimestamp(),
    });

    const historyColRef = collection(db, 'users', user.uid, 'history');
    await addDoc(historyColRef, {
        type: 'saved-pet',
        data: pet,
        createdAt: serverTimestamp()
    });
  };

  const removeSavedPet = async (breedName: string) => {
    if (!user) return;
    const petToRemove = savedPets.find(p => p.breedName === breedName);
    if (petToRemove && petToRemove.id) {
        const petDocRef = doc(db, 'users', user.uid, 'savedPets', petToRemove.id);
        await deleteDoc(petDocRef);
    }
  };
  
  const value = { savedPets, addSavedPet, removeSavedPet };

  return <SavedPetsContext.Provider value={value}>{children}</SavedPetsContext.Provider>;
};
