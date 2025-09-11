"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (user: User, isNewUser?: boolean) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('all-paws-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('all-paws-user');
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = (userData: User, isNewUser = false) => {
    try {
      localStorage.setItem('all-paws-user', JSON.stringify(userData));
      setUser(userData);
      if (isNewUser) {
        router.push('/onboarding');
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
       console.error("Failed to save user to localStorage", error);
    }
  };

  const signOut = () => {
    localStorage.removeItem('all-paws-user');
    setUser(null);
    router.push('/login');
  };

  const value = { user, loading, signIn, signOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
