'use client';

// Round initials in the role color, used across Community Chat and direct chats.
// Hovering or focusing them shows a profile card with the company name and type.
import RoleBadge from './RoleBadge';
import { ROLE_COLORS } from './groupTypes';

export function initialsOf(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}

// Larger avatar without the hover card, for conversation headers that already show the name
export function PlainAvatar({ name, role }: { name: string; role?: string }) {
  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
      style={{ background: (role && ROLE_COLORS[role]) || '#6b7280' }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </div>
  );
}

export default function RoleAvatar({ name, role }: { name: string; role: string }) {
  const initials = initialsOf(name);
  const color = ROLE_COLORS[role] ?? '#6b7280';
  return (
    <div className="group relative shrink-0">
      <div
        tabIndex={0}
        aria-label={name}
        className="flex h-8 w-8 cursor-default items-center justify-center rounded-full text-[11px] font-bold text-white outline-none transition-shadow group-hover:ring-4 focus-visible:ring-4"
        style={{ background: color, ['--tw-ring-color' as string]: `${color}33` }}
      >
        {initials}
      </div>
      {/* Profile card above the initials, so it never covers the message text */}
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-3 translate-y-1 opacity-0 transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
      >
        <div
          className="overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white shadow-[0_12px_32px_rgba(43,21,8,0.16)]"
          style={{ backgroundImage: `linear-gradient(180deg, ${color}14, #ffffff 70%)` }}
        >
          <div className="h-1" style={{ background: color }} />
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm" style={{ background: color }}>
              {initials}
            </div>
            <div>
              <p className="whitespace-nowrap text-[15px] font-semibold leading-tight text-neutral-900">{name}</p>
              <div className="mt-1.5"><RoleBadge role={role} /></div>
            </div>
          </div>
        </div>
        {/* Arrow pointing down at the initials */}
        <span className="absolute -bottom-[6px] left-[11px] h-3 w-3 rotate-45 border-b border-r border-[#e8e0d6] bg-white" aria-hidden="true" />
      </div>
    </div>
  );
}
