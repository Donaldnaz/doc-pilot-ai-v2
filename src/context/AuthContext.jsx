import React, { createContext, useCallback, useContext, useState } from 'react';
import { acceptGmailProfile, acceptGoogleCredential, clearStoredUser, loadStoredUser, rememberAccount, storeUser } from '../utils/gmailAuth';

const AuthContext = createContext(null);

function noticeFor(intent, created, user) {
  if (intent === 'signup' && created) return `Account created for ${user.email}.`;
  if (intent === 'signup') return 'This Gmail already has a DocPilot account, so you are signed in.';
  if (created) return `No account was on file, so we created one for ${user.email}.`;
  return '';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadStoredUser());
  const [notice, setNotice] = useState('');

  const completeSignIn = useCallback((user, intent) => {
    const created = rememberAccount(user);
    storeUser(user);
    setUser(user);
    setNotice(noticeFor(intent, created, user));
    return { ok: true, user, created };
  }, []);

  const signInWithGoogle = useCallback((credential, intent = 'signin') => {
    const result = acceptGoogleCredential(credential);
    if (!result.ok) return result;
    return completeSignIn(result.user, intent);
  }, [completeSignIn]);

  const signInWithCredential = useCallback((credential) => signInWithGoogle(credential, 'signin'), [signInWithGoogle]);

  const signInWithProfile = useCallback((profile) => {
    const result = acceptGmailProfile(profile);
    if (!result.ok) return result;
    return completeSignIn(result.user, 'signin');
  }, [completeSignIn]);

  const clearNotice = useCallback(() => setNotice(''), []);

  const signOut = useCallback(() => {
    clearStoredUser();
    setUser(null);
    setNotice('');
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
  }, []);

  const value = {
    user,
    notice,
    clearNotice,
    signInWithCredential,
    signInWithProfile,
    signInWithGoogle,
    signOut,
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
