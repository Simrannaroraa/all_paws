
"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { 
    onAuthStateChanged, 
    User as FirebaseUser,
    signOut as firebaseSignOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface User {
  uid: string;
  name: string;
  email: string | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<any>;
  signUp: (name: string, email: string, pass: string) => Promise<any>;
  signInWithGoogle: () => Promise<any>;
  signOut: () => void;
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
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
             setUser({
                uid: firebaseUser.uid,
                name: userDoc.data().name,
                email: firebaseUser.email,
            });
        } else {
            // Handle case where user exists in Auth but not Firestore
            // This might happen with Google Sign-in for the first time
            const name = firebaseUser.displayName || 'New User';
             await setDoc(userDocRef, { name: name, email: firebaseUser.email });
             setUser({
                uid: firebaseUser.uid,
                name: name,
                email: firebaseUser.email,
            });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = (email: string, pass: string) => {
    return signInWithEmailAndPassword(auth, email, pass).then(() => {
        router.push('/');
    });
  };

  const signUp = (name: string, email: string, pass: string) => {
    return createUserWithEmailAndPassword(auth, email, pass)
      .then(async (userCredential) => {
        const firebaseUser = userCredential.user;
        await setDoc(doc(db, "users", firebaseUser.uid), {
          name,
          email,
        });
        router.push('/onboarding');
      });
  };
  
  const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider).then(async (result) => {
        const firebaseUser = result.user;
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        // If the user is new, redirect to onboarding
        if (!userDoc.exists()) {
             await setDoc(userDocRef, { name: firebaseUser.displayName, email: firebaseUser.email });
             router.push('/onboarding');
        } else {
            router.push('/');
        }
    });
  };


  const signOut = () => {
    firebaseSignOut(auth).then(() => {
      router.push('/login');
    });
  };

  const value = { user, loading, signIn, signOut, signUp, signInWithGoogle };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
