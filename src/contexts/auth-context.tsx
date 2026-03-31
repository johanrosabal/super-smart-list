"use client";

import React, { createContext, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase } from '@/firebase';
import { deleteUser, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useUser as useFirebaseUser } from '@/firebase/provider';

type SignupData = {
  firstName: string;
  lastName: string;
  secondLastName?: string;
  phoneNumber?: string;
  birthDate?: string;
  email: string;
  password: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { auth, firestore } = useFirebase();
  const { user: firebaseUser, isUserLoading: isAuthLoading } = useFirebaseUser();
  
  const userDocRef = useMemo(() => {
    if (!firestore || !firebaseUser) return null;
    return doc(firestore, 'users', firebaseUser.uid);
  }, [firestore, firebaseUser]);

  const { data: appUser, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const loading = isAuthLoading || (!!firebaseUser && isUserDocLoading);

  const login = useCallback(async (email: string, pass: string): Promise<void> => {
    if (!auth) throw new Error("Auth service not available");
    await signInWithEmailAndPassword(auth, email, pass);
  }, [auth]);

  const signup = useCallback(async (data: SignupData): Promise<void> => {
    if (!auth || !firestore) {
      throw new Error("Auth or Firestore service not ready");
    }
    const { email, password, firstName, lastName, secondLastName, phoneNumber, birthDate } = data;
    
    let createdUser = null;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      createdUser = userCredential.user;

      const userDocRef = doc(firestore, "users", createdUser.uid);
      const adminRoleDocRef = doc(firestore, "roles_admin", createdUser.uid);
      
      const newUserProfile = {
        email,
        firstName,
        lastName,
        secondLastName: secondLastName || "",
        phoneNumber: phoneNumber || "",
        birthDate: birthDate || "",
        role: 'ADMIN', // Set as ADMIN for the user currently developing
        avatarUrl: `https://picsum.photos/seed/${createdUser.uid}/100/100`,
      };
      
      // We perform these writes. The rules now allow the user to create their own admin role.
      await setDoc(userDocRef, newUserProfile);
      await setDoc(adminRoleDocRef, { userId: createdUser.uid });
      
    } catch (error) {
      console.error("Error during signup process:", error);
      // Clean up the auth user if the database profile creation failed
      if (createdUser) {
        try {
          await deleteUser(createdUser);
        } catch (cleanupError) {
          console.error("Failed to cleanup auth user after failed signup:", cleanupError);
        }
      }
      throw error;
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

  const userWithCombinedDetails = useMemo(() => {
    if (loading || !firebaseUser) return null;
    
    if (!appUser) {
      return {
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName: firebaseUser.displayName || firebaseUser.email!,
        name: firebaseUser.displayName || firebaseUser.email!,
        avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/100/100`,
        role: 'NORMAL',
        firstName: '',
        lastName: '',
      } as User;
    }

    return {
        ...appUser,
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        displayName: `${appUser.firstName} ${appUser.lastName}`.trim() || firebaseUser.displayName || appUser.email,
    };
  }, [appUser, firebaseUser, loading]);


  const value = useMemo(() => ({ 
    user: userWithCombinedDetails, 
    login,
    signup,
    logout, 
    loading 
  }), [userWithCombinedDetails, login, signup, logout, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}