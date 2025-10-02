"use client";

import React, { createContext, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { setDocumentNonBlocking, initiateEmailSignUp, initiateEmailSignIn } from '@/firebase/non-blocking-firebase';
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
  login: (email: string, pass: string) => Promise<void>;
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

  // The 'loading' state is true if we are checking auth OR if we have a user but are still fetching their profile data.
  const loading = isAuthLoading || (!!firebaseUser && isUserDocLoading);

  const login = useCallback(async (email: string, pass: string): Promise<void> => {
    if (!auth) {
      console.error("Auth service not available");
      return;
    };
    initiateEmailSignIn(auth, email, pass);
  }, [auth]);

  const signup = useCallback(async (data: SignupData): Promise<boolean> => {
    if (!auth || !firestore) return false;
    const { email, password, firstName, lastName, secondLastName, phoneNumber, birthDate } = data;
    
    try {
      // This part still needs to be awaited to get the user credential for doc creation
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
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

  const userWithCombinedDetails = useMemo(() => {
    // If we are still loading, or don't have the firebase user, there's no user.
    if (loading || !firebaseUser) {
      return null;
    }
    // If we have a firebase user, but not their app data yet, we can return a partial object.
    if (!appUser) {
      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName: firebaseUser.displayName,
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email!,
        avatarUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/100/100`,
        // The role is unknown, so we can't assign it yet.
        // The layout will handle this loading state.
        role: 'NORMAL', // Default or keep it undefined until loaded
        firstName: '',
        lastName: '',
      } as User;
    }

    // When both are loaded, return the full object.
    return {
        ...appUser,
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName || `${appUser.firstName} ${appUser.lastName}`,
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
