'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { auth } from './firebase';
import { setAdminFlag } from './admin-flag';

// Admin auth in the browser (loaded only inside /admin).
//
// "Admin" is a custom claim on the Firebase account (admin: true), set once
// with scripts/set-admin-claim.mjs (ROADMAP B3.1). Firestore and Storage rules
// check the same claim, and the server checks it again for the session cookie.

export type SessionResult = 'ok' | 'unconfigured' | 'rejected';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  /** Signs in, then confirms the admin role and opens a server session. */
  signIn: (email: string, password: string) => Promise<{ admin: boolean; session: SessionResult }>;
  /** Opens a server session for the current user (right after sign-in only). */
  startSession: () => Promise<SessionResult>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function hasAdminClaim(user: User, forceRefresh = false) {
  const token = await user.getIdTokenResult(forceRefresh);
  return token.claims.admin === true;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (next) => {
      const admin = next ? await hasAdminClaim(next).catch(() => false) : false;
      setUser(next);
      setIsAdmin(admin);
      setLoading(false);
      // Lets public pages show an Admin shortcut without loading Firebase (lib/admin-flag.ts).
      setAdminFlag(admin);
    });
  }, []);

  const startSession = useCallback(async (): Promise<SessionResult> => {
    const current = auth.currentUser;
    if (!current) return 'rejected';
    const idToken = await current.getIdToken();
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    if (!res.ok) return 'rejected';
    const body = (await res.json().catch(() => ({}))) as { status?: string };
    return body.status === 'unconfigured' ? 'unconfigured' : 'ok';
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => undefined);
    await signOut(auth);
    setAdminFlag(false);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      // Force a fresh token so a newly granted role is picked up.
      const admin = await hasAdminClaim(credential.user, true);
      setIsAdmin(admin);
      if (!admin) return { admin: false, session: 'rejected' as const };
      return { admin: true, session: await startSession() };
    },
    [startSession]
  );

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, signIn, startSession, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
