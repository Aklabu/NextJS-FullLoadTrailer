'use client';

// Signs this browser out soon after the account logs in on another browser.
// Checks every 15s while the tab is visible, and right away when the user returns to the tab.

import { useEffect } from 'react';
import { checkSession } from '@/features/auth/api/authApi';
import { getAccessToken, getRefreshToken } from '@/lib/api/tokens';

const CHECK_INTERVAL_MS = 15000;

export default function SessionWatcher() {
  useEffect(() => {
    const check = () => {
      if (document.hidden) return;
      if (!getAccessToken() && !getRefreshToken()) return;
      // apiFetch handles a session_replaced answer itself; other failures are left to the page
      checkSession().catch(() => {});
    };

    const timer = setInterval(check, CHECK_INTERVAL_MS);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  return null;
}
