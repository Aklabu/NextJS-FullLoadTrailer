'use client';

// Branded date picker used for every date field on the site.
// Value in and out is a plain 'YYYY-MM-DD' string (same as a native <input type="date">),
// or '' when empty, so it drops in wherever a date input was used.
//
//   <DatePicker id="pickupDate" value={date} onChange={setDate} min={today} />

import { useEffect, useId, useRef, useState } from 'react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// 'YYYY-MM-DD' <-> local Date, without time-zone shifts
function parse(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}
function toValue(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function sameDay(a: Date | null, b: Date | null) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Earliest / latest selectable day, 'YYYY-MM-DD' */
  min?: string;
  max?: string;
  invalid?: boolean;
  disabled?: boolean;
  /** Classes for the field itself, so it matches the surrounding form's inputs */
  className?: string;
  'aria-label'?: string;
}

export default function DatePicker({
  id, value, onChange, placeholder = 'Select date', min, max, invalid = false, disabled = false,
  className = 'w-full rounded-xl border border-[#e0d5c8] bg-white px-4 py-3 text-sm',
  'aria-label': ariaLabel,
}: DatePickerProps) {
  const selected = parse(value);
  const minDate = min ? parse(min) : null;
  const maxDate = max ? parse(max) : null;
  const today = new Date();

  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [view, setView] = useState(() => {
    const base = selected ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const popupId = useId();

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  function toggle() {
    if (disabled) return;
    if (!open) {
      const base = selected ?? today;
      setView(new Date(base.getFullYear(), base.getMonth(), 1));
      // Open upwards when there isn't room for the calendar below the field
      const rect = rootRef.current?.getBoundingClientRect();
      setOpenUp(!!rect && window.innerHeight - rect.bottom < 380 && rect.top > 380);
    }
    setOpen((o) => !o);
  }

  function isDisabled(d: Date) {
    return (!!minDate && d < minDate) || (!!maxDate && d > maxDate);
  }

  function pick(d: Date) {
    if (isDisabled(d)) return;
    onChange(toValue(d));
    setOpen(false);
  }

  // 6 weeks × 7 days, starting on the Sunday on/before the 1st
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));

  const label = selected
    ? selected.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  const shiftMonth = (n: number) => setView((v) => new Date(v.getFullYear(), v.getMonth() + n, 1));

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={toggle}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        aria-label={ariaLabel}
        className={`${className} flex items-center justify-between gap-2 text-left outline-none transition-colors focus:ring-2 focus:ring-[#fc3f07]/20 disabled:cursor-not-allowed disabled:opacity-60`}
        style={{ borderColor: invalid ? '#ef4444' : open ? '#fc3f07' : undefined }}
      >
        <span className={`min-w-0 truncate whitespace-nowrap ${label ? 'text-neutral-900' : 'text-neutral-400'}`}>{label || placeholder}</span>
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 shrink-0 ${open ? 'text-[#fc3f07]' : 'text-neutral-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
      </button>

      {open && (
        <div
          id={popupId}
          role="dialog"
          aria-label="Choose a date"
          className={`absolute left-0 z-50 w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#e8e0d6] bg-white p-4 shadow-[0_16px_40px_rgba(7,25,36,0.16)] ${openUp ? 'bottom-full mb-2' : 'top-full mt-2'}`}
        >
          {/* Month header */}
          <div className="mb-3 flex items-center justify-between">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-[#fff4ec] hover:text-[#fc3f07]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M12.7 5.3a1 1 0 010 1.4L9.42 10l3.3 3.3a1 1 0 01-1.42 1.4l-4-4a1 1 0 010-1.4l4-4a1 1 0 011.42 0z" clipRule="evenodd" /></svg>
            </button>
            <p className="text-[15px] font-semibold text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
              {MONTHS[view.getMonth()]} {view.getFullYear()}
            </p>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-[#fff4ec] hover:text-[#fc3f07]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M7.3 14.7a1 1 0 010-1.4L10.58 10 7.3 6.7a1 1 0 011.42-1.4l4 4a1 1 0 010 1.4l-4 4a1 1 0 01-1.42 0z" clipRule="evenodd" /></svg>
            </button>
          </div>

          {/* Weekdays */}
          <div className="mb-1 grid grid-cols-7">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral-400">{d}</span>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-y-1">
            {days.map((d) => {
              const inMonth = d.getMonth() === view.getMonth();
              const isSel = sameDay(d, selected);
              const isToday = sameDay(d, today);
              const off = isDisabled(d);
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  onClick={() => pick(d)}
                  disabled={off}
                  aria-pressed={isSel}
                  aria-label={d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                  className={[
                    'mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors',
                    isSel ? 'bg-[#fc3f07] font-semibold text-white shadow-sm'
                      : off ? 'cursor-not-allowed text-neutral-300 line-through decoration-neutral-200'
                      : inMonth ? 'text-neutral-800 hover:bg-[#fff4ec] hover:text-[#d93506]'
                      : 'text-neutral-300 hover:bg-[#fff4ec] hover:text-[#d93506]',
                    isToday && !isSel ? 'font-semibold text-[#fc3f07] ring-1 ring-inset ring-[#fc3f07]/40' : '',
                  ].join(' ')}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-3 flex items-center justify-between border-t border-[#f0ece6] pt-3">
            <button type="button" onClick={() => { onChange(''); setOpen(false); }}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-neutral-800">
              Clear
            </button>
            <button type="button" onClick={() => pick(new Date(today.getFullYear(), today.getMonth(), today.getDate()))}
              disabled={isDisabled(new Date(today.getFullYear(), today.getMonth(), today.getDate()))}
              className="rounded-lg bg-[#fff4ec] px-3 py-1 text-xs font-semibold text-[#d93506] transition-colors hover:bg-[#ffe6d5] disabled:opacity-40">
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
