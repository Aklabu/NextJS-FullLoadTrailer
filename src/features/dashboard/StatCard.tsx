import type { StatCardProps } from './types';

export function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#f0c896] hover:shadow-md">
      {/* Soft corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#fff4ec] transition-transform group-hover:scale-125"
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[1px] text-neutral-400">{label}</p>
        {icon && (
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f0c896] bg-[#fff4ec] text-lg"
            role="img"
            aria-label={label}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="relative mt-3 text-4xl font-bold tracking-tight text-[#1a1a2e]">{value}</p>
    </div>
  );
}
