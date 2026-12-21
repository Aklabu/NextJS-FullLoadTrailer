'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getAccessToken, getRefreshToken } from '@/lib/api/tokens';
import { getUnreadCount } from './api/notificationsApi';
import type { UnreadCounts } from './types';

interface NotificationContextValue {
  unreadCounts: UnreadCounts;
  setUnreadCounts: React.Dispatch<React.SetStateAction<UnreadCounts>>;
  refreshUnreadCounts: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [unreadCounts, setUnreadCounts] = useState<UnreadCounts>({
    total: 0,
    bids: 0,
    messages: 0,
    reviews: 0,
  });

  // Stable identity — consumers use this in effect dependencies
  const refreshUnreadCounts = useCallback(async () => {
    // Logged out — nothing to fetch
    if (!getAccessToken() && !getRefreshToken()) return;
    try {
      const counts = await getUnreadCount();
      setUnreadCounts(counts);
    } catch (err) {
      // Silently fail - user might not be logged in
      console.debug('Failed to fetch unread counts:', err);
    }
  }, []);

  // Adaptive polling: poll more frequently when tab is active, less when inactive
  useEffect(() => {
    let interval: NodeJS.Timeout;
    let isTabVisible = !document.hidden;

    // Start polling based on tab visibility
    const startPolling = () => {
      clearInterval(interval);
      // Active tab: 1 minute, Inactive tab: 5 minutes
      const pollInterval = isTabVisible ? 60000 : 300000;
      interval = setInterval(refreshUnreadCounts, pollInterval);
    };

    startPolling();

    // Adjust polling when tab visibility changes
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        // Tab became active - refresh immediately and restart polling
        refreshUnreadCounts();
      }
      startPolling();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [refreshUnreadCounts]);

  return (
    <NotificationContext.Provider value={{ unreadCounts, setUnreadCounts, refreshUnreadCounts }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
