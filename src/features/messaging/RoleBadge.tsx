// Role badge used everywhere in Community Chat — same color, shape and icon for each role
import type { ReactNode } from 'react';
import { ROLE_COLORS } from './groupTypes';

type CommunityRole = 'shipper' | 'broker' | 'carrier';

// Outline icons in one shared style (Lucide shapes)
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
      strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 shrink-0" aria-hidden="true">
      {children}
    </svg>
  );
}

function TruckIcon() {
  return (
    <Icon>
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </Icon>
  );
}

function HouseIcon() {
  return (
    <Icon>
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </Icon>
  );
}

function HandshakeIcon() {
  return (
    <Icon>
      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
      <path d="m21 3 1 11h-2" />
      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
      <path d="M3 4h8" />
    </Icon>
  );
}

const ROLE_BADGES: Record<CommunityRole, { label: string; icon: ReactNode }> = {
  carrier: { label: 'Carrier', icon: <TruckIcon /> },
  shipper: { label: 'Moving Company', icon: <HouseIcon /> },
  broker: { label: 'HHG Broker', icon: <HandshakeIcon /> },
};

export default function RoleBadge({ role }: { role: string }) {
  const badge = ROLE_BADGES[role as CommunityRole];
  if (!badge) return null;
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
      style={{ background: ROLE_COLORS[role] }}
    >
      {badge.icon}
      {badge.label}
    </span>
  );
}
