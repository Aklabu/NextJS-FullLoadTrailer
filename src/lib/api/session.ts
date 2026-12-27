// Single-browser sessions — logging in on another browser signs this one out.
// The API answers 401 with errors.code 'session_replaced'; live sockets close with code 4001.

import { clearTokens } from './tokens';

export const SESSION_REPLACED_CODE = 'session_replaced';
export const SESSION_REPLACED_CLOSE_CODE = 4001;

// Survives the redirect so the login page can explain why the user was signed out
const SIGNED_OUT_REASON_KEY = 'ftl_signed_out_reason';

export function isSessionReplaced(errors: unknown): boolean {
  const code = (errors as { code?: unknown } | null)?.code;
  return code === SESSION_REPLACED_CODE || (Array.isArray(code) && code[0] === SESSION_REPLACED_CODE);
}

// Drops this browser's tokens and sends it to the login page
export function endReplacedSession(): void {
  if (typeof window === 'undefined') return;
  clearTokens();
  sessionStorage.setItem(SIGNED_OUT_REASON_KEY, SESSION_REPLACED_CODE);
  if (!window.location.pathname.startsWith('/auth/login')) window.location.replace('/auth/login');
}

// Read once by the login page, so the notice shows a single time
export function takeSignedOutReason(): string | null {
  if (typeof window === 'undefined') return null;
  const reason = sessionStorage.getItem(SIGNED_OUT_REASON_KEY);
  sessionStorage.removeItem(SIGNED_OUT_REASON_KEY);
  return reason;
}
