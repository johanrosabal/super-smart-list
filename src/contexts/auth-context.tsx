"use client";

import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase, useUser } from '@/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useDoc } from '@/firebase/firestore/use-doc';

type SignupData = {
  firstName: string;
  lastName: string;
  secondLastName?: string;
  phoneNumber?: string;
  birthDate?: string;
  email: string;
  password;
}
interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<boolean>;
  signup: (data: SignupData) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, firestore } = useFirebase();
  const { user: firebaseUser, isUserLoading: isAuthLoading } = useUser();
  
  const userDocRef = useMemo(() => {
    if (!firestore || !firebaseUser) return null;
    return doc(firestore, 'users', firebaseUser.uid);
  }, [firestore, firebaseUser]);

  const { data: appUser, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const loading = isAuthLoading || (!!firebaseUser && isUserDocLoading);

  const login = useCallback(async (email: string, pass: string): Promise<boolean> => {
    if (!auth) return false;
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      return true;
    } catch (error) {
      console.error("Firebase login failed", error);
      return false;
    }
  }, [auth]);

  const signup = useCallback(async (data: SignupData): Promise<boolean> => {
    if (!auth || !firestore) return false;
    const { email, password, firstName, lastName, secondLastName, phoneNumber, birthDate } = data;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDocRef = doc(firestore, "users", user.uid);
      const newUser: Omit<User, 'id' | 'password' | 'name' | 'displayName'> = {
        email,
        firstName,
        lastName,
        secondLastName,
        phoneNumber,
        birthDate,
        role: 'NORMAL',
        avatarUrl: `https://picsum.photos/seed/${user.uid}/100/100`,
      };
      
      setDocumentNonBlocking(userDocRef, newUser, {});
      
      return true;
    } catch (error) {
      console.error("Firebase signup failed", error);
      return false;
    }
  }, [auth, firestore]);

  const logout = useCallback(async () => {
    if (!auth) return;
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Firebase logout failed", error);
    }
  }, [auth]);

  const value = useMemo(() => ({ 
    user: appUser, 
    login,
    signup,
    logout, 
    loading 
  }), [appUser, login, signup, logout, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
