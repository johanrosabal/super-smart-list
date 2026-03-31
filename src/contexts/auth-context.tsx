
"use client";

import React, { createContext, useMemo, useCallback } from 'react';
import type { User } from '@/lib/types';
import { useFirebase } from '@/firebase';
import { deleteUser, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { initiateEmailSignIn } from '@/firebase/non-blocking-firebase';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useUser as useFirebaseUser } from '@/firebase/provider';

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

  const loading = isAuthLoading || (!!firebaseUser && isUserDocLoading);

  const login = useCallback(async (email: string, pass: string): Promise<void> => {
    if (!auth) throw new Error("Auth service not available");
    await initiateEmailSignIn(auth, email, pass);
  }, [auth]);

  const signup = useCallback(async (data: SignupData): Promise<void> => {
    if (!auth || !firestore) {
      throw new Error("Auth or Firestore service not ready");
    }
    const { email, password, firstName, lastName, secondLastName, phoneNumber, birthDate } = data;
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      try {
        const userDocRef = doc(firestore, "users", firebaseUser.uid);
        const adminRoleDocRef = doc(firestore, "roles_admin", firebaseUser.uid);
        
        const newUser: Omit<User, 'id' | 'password' | 'name' | 'displayName'> = {
          email,
          firstName,
          lastName,
          secondLastName,
          phoneNumber,
          birthDate,
          role: 'ADMIN', // Mantengo ADMIN para pruebas del desarrollador
          avatarUrl: `https://picsum.photos/seed/${firebaseUser.uid}/100/100`,
        };
        
        // Creamos el perfil del usuario
        await setDoc(userDocRef, newUser);
        
        // También creamos el registro en roles_admin para cumplir con las reglas de seguridad
        await setDoc(adminRoleDocRef, { userId: firebaseUser.uid });
        
      } catch (firestoreError) {
        // Si falla la base de datos, eliminamos el usuario de auth para evitar inconsistencias
        await deleteUser(firebaseUser);
        throw firestoreError;
      }
    } catch (error) {
      console.error("Error durante el registro:", error);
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
