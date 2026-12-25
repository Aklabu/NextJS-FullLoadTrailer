import Link from 'next/link';
import type { QuickAction } from './types';

interface QuickActionCardProps {
  action: QuickAction;
}

// Large tile used in the dashboard's "Quick actions" panel
export function QuickActionCard({ action }: QuickActionCardProps) {
  const primary = action.variant === 'primary';

  return (
    <Link
      href={action.href}
      className={`group flex h-full flex-col rounded-2xl border p-5 transition-all hover:-translate-y-0.5 ${
        primary
          ? 'border-transparent bg-[#fc3f07] text-white shadow-[0_8px_22px_rgba(252,63,7,0.3)] hover:bg-[#d93506]'
          : 'border-[#e8e0d6] bg-white text-neutral-900 hover:border-[#f0c896] hover:bg-[#fffaf5] hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-2xl ${
            primary ? 'border-white/20 bg-white/15' : 'border-[#f0c896] bg-[#fff4ec]'
          }`}
          role="img"
          aria-label={action.label}
        >
          {action.icon}
        </span>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all group-hover:translate-x-0.5 ${
            primary
              ? 'border-white/40 text-white'
              : 'border-[#e8e0d6] text-neutral-400 group-hover:border-[#fc3f07] group-hover:bg-[#fc3f07] group-hover:text-white'
          }`}
          aria-hidden="true"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
          </svg>
        </span>
      </div>
      <span className="mt-5 block text-lg font-bold">{action.label}</span>
      <span className={`mt-1 block text-sm leading-relaxed ${primary ? 'text-white/85' : 'text-neutral-500'}`}>
        {action.description}
      </span>
    </Link>
  );
}
