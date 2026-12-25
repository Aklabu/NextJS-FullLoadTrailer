'use client';

import { useEffect, useRef } from 'react';
import { ChangePasswordForm } from './ChangePasswordForm';

// Change password in a dialog over the Profile page, instead of a separate page.
export function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // Esc closes; lock page scroll while open; start typing in the first field
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector<HTMLInputElement>('input')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[rgba(7,25,36,0.55)] backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        className="relative max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border border-[#e8e0d6] bg-white p-7 shadow-[0_24px_60px_rgba(7,25,36,0.25)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-[#fff4ec] hover:text-[#fc3f07]"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>

        <div className="mb-6 pr-8">
          <h2 id="change-password-title" className="text-xl font-normal text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Change password
          </h2>
          <p className="mt-1 text-sm text-neutral-500">Choose a strong password you haven&apos;t used before.</p>
        </div>

        <ChangePasswordForm onDone={onClose} />
      </div>
    </div>
  );
}
