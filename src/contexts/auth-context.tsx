"use client";

import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase, useUser } from '@/firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, firestore } = useFirebase();
  const { user: firebaseUser, isUserLoading } = useUser();
  const [appUser, setAppUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserDoc = async (uid: string) => {
      if (!firestore) return;
      try {
        const userDocRef = doc(firestore, 'users', uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setAppUser({ id: userDoc.id, ...userDoc.data() } as User);
        } else {
          // Handle case where user exists in Auth but not in Firestore
          setAppUser(null);
        }
      } catch (error) {
        console.error("Failed to fetch user document from Firestore", error);
        setAppUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    if (isUserLoading) {
      setLoading(true);
    } else if (firebaseUser) {
      setLoading(true);
      fetchUserDoc(firebaseUser.uid);
    } else {
      setAppUser(null);
      setLoading(false);
    }
  }, [firebaseUser, isUserLoading, firestore]);

  const login = useCallback(async (email: string, pass: string): Promise<boolean> => {
    if (!auth) return false;
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, pass);
      // onAuthStateChanged in useUser and this component will handle the rest
      return true;
    } catch (error) {
      console.error("Firebase login failed", error);
      setLoading(false);
      return false;
    }
  }, [auth]);

  const logout = useCallback(async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setAppUser(null);
    } catch (error) {
      console.error("Firebase logout failed", error);
    }
  }, [auth]);

  const value = useMemo(() => ({ 
    user: appUser, 
    login, 
    logout, 
    loading 
  }), [appUser, login, logout, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
