

"use client";

import React, { createContext, useState, useEffect, ReactNode, Dispatch, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { 
    onAuthStateChanged, 
    User as FirebaseUser,
    signOut as firebaseSignOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

interface User {
  uid: string;
  name: string;
  email: string | null;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  setUser: Dispatch<SetStateAction<User | null>>;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<any>;
  signUp: (name: string, email: string, pass: string) => Promise<any>;
  signOut: () => void;
  sendPasswordReset: (email: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        
        // Use onSnapshot to listen for real-time updates to user document (like avatar change)
        const unsubUserDoc = onSnapshot(userDocRef, (userDoc) => {
            if (userDoc.exists()) {
                 setUser({
                    uid: firebaseUser.uid,
                    name: userDoc.data().name,
                    email: firebaseUser.email,
                    avatarUrl: userDoc.data().avatarUrl
                });
            }
        });

        // Check if doc exists to create it on first login
        const userDoc = await getDoc(userDocRef);
        if (!userDoc.exists()) {
            const name = firebaseUser.displayName || 'New User';
             await setDoc(userDocRef, { name: name, email: firebaseUser.email, avatarUrl: '' });
             setUser({
                uid: firebaseUser.uid,
                name: name,
                email: firebaseUser.email,
                avatarUrl: ''
            });
        }
        
        // Return the unsubscribe function for the user document listener
        return () => unsubUserDoc();
      } else {
        setUser(null);
        setLoading(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = (email: string, pass: string) => {
    return signInWithEmailAndPassword(auth, email, pass).then(() => {
        router.push('/dashboard');
    });
  };

  const signUp = (name: string, email: string, pass: string) => {
    return createUserWithEmailAndPassword(auth, email, pass)
      .then(async (userCredential) => {
        const firebaseUser = userCredential.user;
        await setDoc(doc(db, "users", firebaseUser.uid), {
          name,
          email,
          gender: 'Prefer not to say',
          age: null,
          avatarUrl: ''
        });
        router.push('/onboarding');
      });
  };

  const sendPasswordReset = (email: string) => {
    return sendPasswordResetEmail(auth, email);
  };

  const signOut = () => {
    firebaseSignOut(auth).then(() => {
      router.push('/login');
    });
  };

  const value = { user, setUser, loading, signIn, signOut, signUp, sendPasswordReset };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
