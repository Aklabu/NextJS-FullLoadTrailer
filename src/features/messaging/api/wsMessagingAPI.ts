// WebSocket API — live message channels
// ws://host/ws/messages/<conversation_id>/?token=<access_token>
// ws://host/ws/community/?token=<access_token>
//
// These sockets only receive. Messages are sent over REST, which confirms the save;
// the server then broadcasts the full payload (with attachments) to every connected client.

import { getAccessToken } from '@/lib/api/tokens';
import { endReplacedSession, SESSION_REPLACED_CLOSE_CODE } from '@/lib/api/session';
import type { MessageAttachment, MessageJobTag } from './messagingAPI';
import type { CommunityMessage } from './groupMessagingAPI';

const RECONNECT_MIN_MS = 1000;
const RECONNECT_MAX_MS = 30000;

// Shape of a direct message pushed from the server
export interface WsIncomingMessage extends MessageJobTag {
  id: string;
  sender_id: string;
  sender_name: string;
  body: string;
  attachments: MessageAttachment[];
  sent_at: string;
  status: 'sent';
  // Set by the sending client — matches the broadcast to its pending copy
  client_id?: string;
}

export type WsCommunityMessage = CommunityMessage & { client_id?: string };

export type WsStatus = 'connecting' | 'open' | 'reconnecting';

export interface LiveSocketHandlers<T> {
  onMessage: (msg: T) => void;
  onStatus: (status: WsStatus) => void;
}

// Opens a socket that reconnects on its own until close() is called.
// Call close() in the component's cleanup to avoid leaks.
function openLiveSocket<T>(path: string, handlers: LiveSocketHandlers<T>): { close: () => void } {
  const wsBase = (process.env.NEXT_PUBLIC_WS_BASE_URL ?? 'ws://127.0.0.1:8000')
    .replace(/^http/, 'ws'); // accept http(s) base URLs too

  let socket: WebSocket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let stopped = false;

  function scheduleReconnect() {
    if (stopped) return;
    handlers.onStatus('reconnecting');
    clearTimeout(timer);
    timer = setTimeout(connect, Math.min(RECONNECT_MIN_MS * 2 ** attempts, RECONNECT_MAX_MS));
    attempts += 1;
  }

  function connect() {
    clearTimeout(timer);
    // Read the token on every attempt — it may have been refreshed since the last one
    const token = getAccessToken();
    if (!token) {
      scheduleReconnect();
      return;
    }
    const current = new WebSocket(`${wsBase}${path}?token=${encodeURIComponent(token)}`);
    socket = current;
    current.onopen = () => {
      if (stopped) return;
      attempts = 0;
      handlers.onStatus('open');
    };
    current.onmessage = (event: MessageEvent) => {
      if (stopped) return;
      let msg: T;
      try {
        msg = JSON.parse(event.data as string) as T;
      } catch {
        // Malformed frame — ignore
        return;
      }
      handlers.onMessage(msg);
    };
    // Also fires after a failed connection attempt
    current.onclose = (event: CloseEvent) => {
      // The account logged in on another browser — stop reconnecting and sign this one out
      if (event.code === SESSION_REPLACED_CLOSE_CODE) {
        stopped = true;
        endReplacedSession();
        return;
      }
      if (socket === current) scheduleReconnect();
    };
  }

  // Skip the wait when the network returns or the user comes back to the tab
  function retryNow() {
    if (document.hidden) return;
    if (socket?.readyState === WebSocket.OPEN || socket?.readyState === WebSocket.CONNECTING) return;
    connect();
  }

  window.addEventListener('online', retryNow);
  document.addEventListener('visibilitychange', retryNow);
  connect();

  return {
    close() {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener('online', retryNow);
      document.removeEventListener('visibilitychange', retryNow);
      socket?.close(1000);
    },
  };
}

// Only participants can connect — the server refuses everyone else
export function createDirectMessageSocket(conversationId: string, handlers: LiveSocketHandlers<WsIncomingMessage>) {
  return openLiveSocket(`/ws/messages/${conversationId}/`, handlers);
}

// Single shared room for all authenticated active users
export function createCommunitySocket(handlers: LiveSocketHandlers<WsCommunityMessage>) {
  return openLiveSocket('/ws/community/', handlers);
}
