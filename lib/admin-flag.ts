'use client';

import { useEffect, useState } from 'react';

// A small browser-only hint that this device has an admin signed in.
// It lets public pages show an "Admin" shortcut WITHOUT loading Firebase Auth,
// which is only loaded inside /admin (ROADMAP F9.10). It is not a security
// check: admin pages and Firestore rules still verify the real sign-in.

const KEY = 'wr-admin';
const EVENT = 'wr-admin-change';

export function setAdminFlag(isAdmin: boolean) {
  try {
    if (isAdmin) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch {
    // Storage unavailable (private mode etc.): the shortcut just won't show.
  }
}

export function useAdminFlag() {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        setIsAdmin(localStorage.getItem(KEY) === '1');
      } catch {
        setIsAdmin(false);
      }
    };
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener(EVENT, read);
      window.removeEventListener('storage', read);
    };
  }, []);
  return isAdmin;
}
