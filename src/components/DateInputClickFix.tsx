'use client';

import { useEffect } from 'react';

// Site-wide: clicking anywhere inside a date field opens its calendar,
// not just the small calendar icon at the right edge.
export function DateInputClickFix() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = e.target;
      if (!(el instanceof HTMLInputElement) || el.type !== 'date' || el.disabled || el.readOnly) return;
      try {
        el.showPicker?.();
      } catch {
        // older browsers, or the picker is already open — the native behaviour still works
      }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
