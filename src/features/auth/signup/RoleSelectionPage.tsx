'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

type Role = 'shipper' | 'carrier' | 'broker';

// House icon — Moving Company
function HouseIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56" aria-hidden="true">
      <path d="M32 8L6 28h8v24h16V38h4v14h16V28h8L32 8z" fill="#fc3f07" opacity="0.15" />
      <path d="M32 8L6 28h8v24h16V38h4v14h16V28h8L32 8z" stroke="#fc3f07" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
      <rect x="24" y="38" width="16" height="14" rx="1" stroke="#fc3f07" strokeWidth="2" fill="none" />
      <circle cx="32" cy="22" r="4" fill="#fc3f07" opacity="0.4" />
    </svg>
  );
}

// Truck icon — Carrier
function TruckIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56" aria-hidden="true">
      <rect x="4" y="20" width="36" height="24" rx="2" fill="#fc3f07" opacity="0.15" stroke="#fc3f07" strokeWidth="2.5" />
      <path d="M40 28h10l8 8v8H40V28z" fill="#fc3f07" opacity="0.15" stroke="#fc3f07" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="14" cy="46" r="5" fill="white" stroke="#fc3f07" strokeWidth="2.5" />
      <circle cx="50" cy="46" r="5" fill="white" stroke="#fc3f07" strokeWidth="2.5" />
      <line x1="4" y1="38" x2="58" y2="38" stroke="#fc3f07" strokeWidth="1.5" strokeDasharray="4 2" />
    </svg>
  );
}

// Handshake icon — Broker
function HandshakeIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="56" height="56" aria-hidden="true">
      <path d="M4 36l12-12 8 4 8-4 12 12" stroke="#fc3f07" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M4 36l8 8 20-16 20 8 8-8" stroke="#fc3f07" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M24 28l8 8 8-8" stroke="#fc3f07" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
      <circle cx="32" cy="20" r="6" fill="#fc3f07" opacity="0.12" stroke="#fc3f07" strokeWidth="2" />
    </svg>
  );
}

const roles = [
  {
    role: 'shipper' as Role,
    Icon: HouseIcon,
    title: 'Moving Company',
    subtitle: 'Post loads',
    description: 'Find reliable carriers, manage shipments, and complete moves.',
    btnLabel: 'Register as a Moving Company',
  },
  {
    role: 'carrier' as Role,
    Icon: TruckIcon,
    title: 'Carrier',
    subtitle: 'Find loads',
    description: 'Search and book household moving loads, (full or partial).',
    btnLabel: 'Register as a Carrier',
  },
  {
    role: 'broker' as Role,
    Icon: HandshakeIcon,
    title: 'Household Goods Broker',
    subtitle: 'Post loads',
    description: 'Post loads and find qualified carriers and moving companies.',
    btnLabel: 'Register as a Household Goods Broker',
  },
];

const benefits = [
  'Create your company profile',
  'Access to the load board',
  'Use industry tools (closing sheets, tracking, etc.)',
  'Grow your network in the moving industry.',
];

// Same warm background as the login / register / reset-password pages
const AUTH_BG =
  'radial-gradient(circle at 15% 10%, #fbe3c4, transparent 50%), radial-gradient(circle at 85% 20%, #f6d9d3, transparent 50%), #fdf6ee';

export default function RoleSelectionPage() {
  const router = useRouter();

  function handleSelect(role: Role) {
    router.push(`/auth/register?role=${role}`);
  }

  return (
    <div className="min-h-screen" style={{ background: AUTH_BG }}>
      {/* Top bar */}
      <div className="wide-form-container flex items-center justify-end py-5">
        <span className="text-sm text-neutral-500">
          Already have an account?{' '}
          <Link href="/auth/login" className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">
            Log in
          </Link>
        </span>
      </div>

      <main className="wide-form-container pb-20 pt-6">
        {/* Page header */}
        <div className="mb-10 text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fc3f07]" />
            CREATE YOUR ACCOUNT
          </span>
          <h1
            className="mt-4 text-[clamp(28px,4vw,40px)] font-normal leading-tight text-neutral-900"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Choose your account type
          </h1>
          <p className="mt-2 text-sm text-neutral-500">Join the #1 marketplace for household moving.</p>
        </div>

        {/* Role cards */}
        <div className="mb-12 grid gap-5 md:grid-cols-3">
          {roles.map((r) => (
            <div
              key={r.role}
              className="group flex flex-col items-center rounded-2xl border border-[#e8e0d6] bg-white px-6 pb-7 pt-8 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#f0c896] hover:shadow-md"
            >
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#fff4ec]">
                <r.Icon />
              </div>
              <h3
                className="text-xl font-normal leading-tight text-neutral-900"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                {r.title}
              </h3>
              <span className="mt-2 rounded-full border border-[#e8c99a] bg-[#fffbf5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[1.2px] text-[#d93506]">
                {r.subtitle}
              </span>
              <p className="mb-6 mt-4 flex-1 text-sm leading-relaxed text-neutral-500">{r.description}</p>
              <button
                type="button"
                onClick={() => handleSelect(r.role)}
                className="w-full rounded-lg bg-[#fc3f07] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d93506]"
              >
                {r.btnLabel}
              </button>
            </div>
          ))}
        </div>

        {/* Account benefits — text on the left, image on the right at its own 563×387 proportions so nothing is cropped */}
        <div className="grid overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white shadow-sm md:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-9 md:px-10 md:py-10">
            <h2
              className="mb-6 text-2xl font-normal text-neutral-900"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Account benefits
            </h2>
            <ul className="flex flex-col gap-3.5">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fff0e0]" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17l-5-5" stroke="#fc3f07" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="text-sm leading-relaxed text-neutral-700">{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative hidden aspect-[563/387] self-center md:block">
            <Image
              src="/images/signup/fulltrailerload.jpg"
              alt="FullTrailerLoad.com on a laptop"
              fill
              style={{ objectFit: 'contain' }}
              sizes="(min-width: 768px) 30vw, 100vw"
            />
            {/* Soft left edge so the photo blends into the white card */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-16"
              style={{ background: 'linear-gradient(to right, #ffffff, rgba(255,255,255,0))' }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
