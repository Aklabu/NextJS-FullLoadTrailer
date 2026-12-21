// List helpers shared by the direct and community chat pages.
// A sent message arrives twice (REST response and live broadcast) in either order,
// so both paths go through confirmMessage to end up with a single copy.

interface ListMessage {
  id: string;
  sent_at: string;
  status: 'sent' | 'sending' | 'error';
}

// Unique per message — two clients must never produce the same id
export function createTempId(): string {
  return `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Add a saved message, replacing its pending copy if there is one
export function confirmMessage<T extends ListMessage>(list: T[], saved: T, tempId?: string): T[] {
  if (list.some((m) => m.id === saved.id)) {
    return list.filter((m) => m.id !== tempId);
  }
  if (tempId && list.some((m) => m.id === tempId)) {
    return list.map((m) => (m.id === tempId ? saved : m));
  }
  return [...list, saved];
}

// True when more was missed than one page holds, so the loaded history has a gap
export function hasGap<T extends ListMessage>(list: T[], latest: T[]): boolean {
  const known = new Set(list.filter((m) => m.status === 'sent').map((m) => m.id));
  return known.size > 0 && latest.length > 0 && !latest.some((m) => known.has(m.id));
}

// Merge the latest page from the server after a (re)connect, keeping unsent messages last
export function mergeLatest<T extends ListMessage>(list: T[], latest: T[]): T[] {
  const latestIds = new Set(latest.map((m) => m.id));
  const time = (m: T) => new Date(m.sent_at).getTime();
  // After a gap keep only what arrived live since — older pages can be loaded again
  const from = hasGap(list, latest) ? time(latest[0]) : -Infinity;
  const kept = list.filter((m) => m.status === 'sent' && !latestIds.has(m.id) && time(m) >= from);
  const sent = [...kept, ...latest].sort((a, b) => time(a) - time(b));
  return [...sent, ...list.filter((m) => m.status !== 'sent')];
}
