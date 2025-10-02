
"use client";

import React, { createContext, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase } from '@/firebase';
import { deleteUser, signOut } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { setDocumentNonBlocking, initiateEmailSignIn } from '@/firebase/non-blocking-firebase';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useUser as useFirebaseUser } from '@/firebase/provider'; // Renamed to avoid conflict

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

  // The 'loading' state is true if we are checking auth OR if we have a user but are still fetching their profile data.
  const loading = isAuthLoading || (!!firebaseUser && isUserDocLoading);

  const login = useCallback(async (email: string, pass: string): Promise<void> => {
    if (!auth) {
      console.error("Auth service not available");
      return;
    };
    initiateEmailSignIn(auth, email, pass);
  }, [auth]);

  const signup = useCallback(async (data: SignupData): Promise<void> => {
    if (!auth || !firestore) {
      console.error("Auth or Firestore service not available");
      throw new Error("Auth service not ready");
    }
    const { email, password, firstName, lastName, secondLastName, phoneNumber, birthDate } = data;
    
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;

      try {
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
        await setDoc(userDocRef, newUser);
      } catch (firestoreError) {
        console.error("Firestore user creation failed, deleting auth user.", firestoreError);
        // If creating the Firestore document fails, delete the auth user to prevent orphans.
        await deleteUser(user);
        // Re-throw the error to be caught by the calling function
        throw firestoreError;
      }
    } catch (error) {
      console.error("Firebase signup failed", error);
      // Re-throw the error so the UI can handle it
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
    if (loading || !firebaseUser) {
      return null;
    }
    
    if (!appUser) {
      return {
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName: firebaseUser.displayName || firebaseUser.email!,
        name: firebaseUser.displayName || firebaseUser.email!,
        avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/100/100`,
        role: 'NORMAL', // Default role until appUser loads
        firstName: '',
        lastName: '',
      } as User;
    }

    return {
        ...appUser,
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        displayName: `${appUser.firstName} ${appUser.lastName}`.trim() || firebaseUser.displayName,
    };
  }, [appUser, firebaseUser, loading])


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
