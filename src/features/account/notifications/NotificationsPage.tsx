'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from '@/features/notifications/api/notificationsApi';
import type { NotificationPreferences, NotificationType } from '@/features/notifications/types';
import { ApiError } from '@/lib/api/client';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

// Only types the backend can send are listed here
const GROUPS: { label: string; items: { key: NotificationType; label: string; description: string }[] }[] = [
  {
    label: 'Marketplace activity',
    items: [
      { key: 'bid_placed', label: 'New bid received', description: 'When a carrier places a bid on your load.' },
      { key: 'bid_countered', label: 'Counteroffer', description: 'When a moving company or household goods broker counters your bid.' },
      { key: 'counter_accepted', label: 'Counteroffer accepted', description: 'When a carrier accepts your counteroffer.' },
      { key: 'bid_accepted', label: 'Bid accepted', description: 'When your bid wins a load.' },
      { key: 'bid_rejected', label: 'Bid not selected', description: 'When your bid is declined or another carrier is chosen.' },
      { key: 'job_details', label: 'Job details received', description: 'When the other party on a booking sends or updates its full job details.' },
    ],
  },
  {
    label: 'Messages & reviews',
    items: [
      { key: 'new_message', label: 'New message', description: 'When you receive a direct message.' },
      { key: 'review_received', label: 'New review', description: 'When another company reviews you after a job.' },
    ],
  },
];

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#fc3f07]"
      style={{ background: checked ? '#fc3f07' : '#e8e0d6' }}
    >
      <span
        className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200"
        style={{ transform: checked ? 'translateX(18px)' : 'translateX(2px)' }}
        aria-hidden="true"
      />
    </button>
  );
}

export default function NotificationsPage() {
  const router = useRouter();
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setPrefs(await getNotificationPreferences());
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 401) { router.push('/auth/login'); return; }
          setLoadError(err.message || 'Failed to load preferences.');
        } else {
          setLoadError('Unable to connect. Check your internet and try again.');
        }
      }
    }
    load();
  }, [router]);

  function updatePref(key: NotificationType, value: boolean) {
    setPrefs((prev) => prev && { ...prev, [key]: value });
    if (saveState === 'saved' || saveState === 'error') setSaveState('idle');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!prefs) return;
    setSaveState('saving');
    setSaveError('');
    try {
      setPrefs(await updateNotificationPreferences(prefs));
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 3000);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) { router.push('/auth/login'); return; }
      setSaveState('error');
      setSaveError(
        err instanceof ApiError
          ? err.message || 'Save failed. Please try again.'
          : 'Unable to connect. Check your internet and try again.'
      );
    }
  }

  const isSaving = saveState === 'saving';

  return (
    <div className="page-container space-y-6 py-10">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1
            className="text-[clamp(22px,3vw,28px)] font-normal text-neutral-900"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Notification Preferences
          </h1>
          <p className="mt-1 text-sm text-neutral-500">Choose which in-app notifications you receive.</p>
        </div>
      </div>

      {loadError && <p className="text-sm text-red-600" role="alert">{loadError}</p>}
      {!prefs && !loadError && <p className="text-sm text-neutral-400">Loading preferences…</p>}

      {prefs && <form onSubmit={handleSave} noValidate>

        {/* Groups */}
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {GROUPS.map((group) => (
            <div key={group.label} className="rounded-2xl border border-[#e8e0d6] bg-white shadow-sm overflow-hidden">
              <div className="border-b border-[#f0ece6] bg-[#fafaf8] px-5 py-2.5">
                <p className="text-xs font-semibold uppercase tracking-[1px] text-neutral-400">{group.label}</p>
              </div>
              <div className="divide-y divide-[#f5f2ee]">
                {group.items.map((item) => (
                  <div key={item.key} className="flex items-center gap-4 px-5 py-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-800">{item.label}</p>
                      <p className="text-xs leading-relaxed text-neutral-400">{item.description}</p>
                    </div>
                    <Toggle
                      checked={prefs[item.key]}
                      onChange={(v) => updatePref(item.key, v)}
                      label={`In-app notifications for ${item.label}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Error */}
        {saveState === 'error' && (
          <p className="mt-4 text-sm text-red-600" role="alert">{saveError}</p>
        )}

        {/* Save */}
        <div className="mt-6 flex items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60 hover:enabled:bg-[#d93506]"
            style={{ background: '#fc3f07' }}
          >
            {isSaving ? (
              <>
                <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving…
              </>
            ) : 'Save preferences'}
          </button>
          {saveState === 'saved' && (
            <span className="flex items-center gap-1.5 text-sm text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Preferences saved
            </span>
          )}
        </div>
      </form>}
    </div>
  );
}
