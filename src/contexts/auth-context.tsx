"use client";

import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase, useUser } from '@/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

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

  const signup = useCallback(async (data: SignupData): Promise<boolean> => {
    if (!auth || !firestore) return false;
    const { email, password, firstName, lastName, secondLastName, phoneNumber, birthDate } = data;
    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user document in Firestore
      const userDocRef = doc(firestore, "users", user.uid);
      const newUser: Omit<User, 'id' | 'password' | 'name' | 'displayName'> = {
        email,
        firstName,
        lastName,
        secondLastName,
        phoneNumber,
        birthDate,
        role: 'Normal',
        avatarUrl: `https://picsum.photos/seed/${user.uid}/100/100`,
      };
      await setDoc(userDocRef, newUser);
      
      // The onAuthStateChanged listener will pick up the new user and set the app user state
      return true;
    } catch (error) {
      console.error("Firebase signup failed", error);
      setLoading(false);
      return false;
    }
  }, [auth, firestore]);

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
