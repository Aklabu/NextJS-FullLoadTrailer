'use client';

// Shows paid-only pages (Marketplace, Messages) in a locked state unless the account can use them:
// an upgrade (or "awaiting payment") prompt on top, then a blurred, non-interactive preview below.
// Access follows the account's *access tier*: its chosen plan once an admin has verified it
// (after payment), otherwise Free.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getMe } from '@/features/auth/api/authApi';
import { ApiError } from '@/lib/api/client';
import type { UserTier } from '@/lib/types/auth';

export type LockedFeature = 'marketplace' | 'messages';

// Plans that unlock each feature (Marketplace is Tier 2 only; private messaging is Tier 1B+)
const ALLOWED_TIERS: Record<LockedFeature, UserTier[]> = {
  marketplace: ['full_marketplace'],
  messages: ['bulletin_plus', 'full_marketplace'],
};

const PLAN_NAMES: Record<UserTier, string> = {
  bulletin_board: 'Free',
  bulletin_plus: 'Bulletin Plus',
  full_marketplace: 'Marketplace',
};

// Older API responses have no access_tier: derive it the same way the server does
function accessTierOf(me: { tier: UserTier; access_tier?: UserTier; verification_status: string }): UserTier {
  if (me.access_tier) return me.access_tier;
  return me.verification_status === 'verified' ? me.tier : 'bulletin_board';
}

const COPY: Record<LockedFeature, { badge: string; title: string; body: string }> = {
  marketplace: {
    badge: 'MARKETPLACE · LOCKED',
    title: 'Unlock the Marketplace',
    body: 'Post loads with pricing, receive bids and counteroffers, and lock in bookings with a Job ID. Upgrade your plan to get access.',
  },
  messages: {
    badge: 'MESSAGES · LOCKED',
    title: 'Unlock private messaging',
    body: 'Chat one-on-one with verified moving companies, carriers and household goods brokers, with every conversation tied to its job. Upgrade your plan to get access.',
  },
};

const PLANS = [
  { name: 'Tier 1+', label: 'Bulletin Plus', perks: ['Private messaging', 'Higher posting limits'] },
  { name: 'Tier 2', label: 'Full Marketplace', perks: ['Everything in Tier 1+', 'Bidding, counteroffers & bookings'] },
];

export function TierGate({ feature, children }: { feature: LockedFeature; children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<'loading' | 'locked' | 'open'>('loading');
  // Set when the account chose a plan that covers this feature but isn't verified yet
  const [awaitingPlan, setAwaitingPlan] = useState<UserTier | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((res) => {
        if (cancelled) return;
        const allowed = ALLOWED_TIERS[feature];
        if (allowed.includes(accessTierOf(res.data))) {
          setState('open');
          return;
        }
        setAwaitingPlan(allowed.includes(res.data.tier) ? res.data.tier : null);
        setState('locked');
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          router.push('/auth/login');
          return;
        }
        // Unknown failure — fall through to the real page, which handles its own errors
        if (!cancelled) setState('open');
      });
    return () => {
      cancelled = true;
    };
  }, [router, feature]);

  if (state === 'loading') {
    return (
      <div className="page-container py-12">
        <div className="h-8 w-64 animate-pulse rounded bg-neutral-200" />
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-neutral-100" />
      </div>
    );
  }

  if (state === 'open') return <>{children}</>;

  const copy = COPY[feature];
  const awaiting = awaitingPlan !== null;

  return (
    <div className="page-container py-10">
      {/* Upgrade prompt */}
      <section className="rounded-2xl border border-[#f0c896] bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-[#fffbf5] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
              <span aria-hidden="true">🔒</span>
              {awaiting ? 'AWAITING PAYMENT' : copy.badge}
            </span>
            <h1
              className="mt-4 text-[clamp(24px,3vw,32px)] font-normal leading-tight text-neutral-900"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              {awaitingPlan ? `Your ${PLAN_NAMES[awaitingPlan]} plan is almost ready` : copy.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              {awaiting
                ? 'The FullTrailerLoad team will contact you to complete the payment process. Once your payment is completed and your account is verified, this page unlocks automatically. Until then you can use all Free features, such as the Bulletin Board and Community Chat.'
                : copy.body}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={awaiting ? '/contact' : '/subscription'}
                className="rounded-xl bg-[#fc3f07] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d93506]"
              >
                {awaiting ? 'Contact our team →' : 'Upgrade my account →'}
              </Link>
              <Link href="/pricing" className="text-sm font-medium text-neutral-500 underline underline-offset-2 hover:text-neutral-700">
                Compare plans
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:w-[420px] md:flex-shrink-0">
            {PLANS.map((plan) => (
              <div key={plan.name} className="rounded-xl border border-[#e8e0d6] bg-[#fdf6ee] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#d93506]">{plan.name}</p>
                <p className="mt-0.5 text-sm font-semibold text-neutral-800">{plan.label}</p>
                <ul className="mt-2 space-y-1">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex gap-1.5 text-xs text-neutral-500">
                      <span className="text-[#fc3f07]" aria-hidden="true">✓</span>
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Locked preview */}
      <div className="relative mt-8 overflow-hidden rounded-2xl">
        <div className="pointer-events-none select-none opacity-90 blur-[1px]" aria-hidden="true" inert>
          {feature === 'marketplace' ? <MarketplacePreview /> : <MessagesPreview />}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-transparent via-transparent to-[#fdf6ee]/60">
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-neutral-600 shadow-md">
            <span aria-hidden="true">🔒</span> {awaiting ? 'Preview — unlocks once verified' : 'Preview — upgrade to unlock'}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Static previews (sample data, never interactive) ────────────────────────

function MarketplacePreview() {
  const loads = [
    { id: 'FTL-10482', route: 'Chicago, IL → Detroit, MI', meta: '53-ft dry van · Jan 12', status: 'Bidding', bids: 4 },
    { id: 'FTL-10477', route: 'Dallas, TX → Houston, TX', meta: '48-ft flatbed · Jan 9', status: 'Open', bids: 0 },
    { id: 'FTL-10461', route: 'Atlanta, GA → Nashville, TN', meta: 'Reefer · Jan 4', status: 'Booked', bids: 6 },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[['Total loads', 12], ['Active bids', 7], ['Booked', 3], ['Completed', 9]].map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-[#e8e0d6] bg-white p-6">
            <p className="text-sm text-neutral-400">{label}</p>
            <p className="mt-1 text-3xl font-bold text-neutral-900">{n}</p>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {loads.map((l) => (
          <div key={l.id} className="flex items-center justify-between rounded-2xl border border-[#e8e0d6] bg-white px-6 py-5">
            <div>
              <p className="text-xs font-semibold text-neutral-400">{l.id}</p>
              <p className="mt-0.5 font-semibold text-neutral-800">{l.route}</p>
              <p className="text-xs text-neutral-400">{l.meta}</p>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm text-neutral-500">{l.bids} bids</p>
              <span className="rounded-full bg-[#fff0e0] px-3 py-1 text-xs font-bold text-[#d93506]">{l.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessagesPreview() {
  const threads = [
    { name: 'FastHaul LLC', job: 'FTL-10482', last: 'We can pick up Thursday morning.', time: '2m' },
    { name: 'RoadLine Co', job: 'FTL-10477', last: 'Is the rate negotiable?', time: '1h' },
    { name: 'Summit Freight', job: 'FTL-10461', last: 'Delivered — POD attached.', time: 'Yesterday' },
  ];
  return (
    <div className="grid min-h-[420px] overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white md:grid-cols-[320px_1fr]">
      <div className="border-r border-[#e8e0d6]">
        {threads.map((t, i) => (
          <div key={t.name} className={`flex gap-3 border-b border-[#f0e9e0] px-5 py-4 ${i === 0 ? 'bg-[#fffbf5]' : ''}`}>
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#f3ede4] text-sm font-bold text-[#fc3f07]">
              {t.name[0]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between">
                <p className="text-sm font-semibold text-neutral-800">{t.name}</p>
                <p className="text-[11px] text-neutral-400">{t.time}</p>
              </div>
              <p className="text-[11px] text-neutral-400">{t.job}</p>
              <p className="truncate text-xs text-neutral-500">{t.last}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="hidden flex-col justify-end gap-3 p-6 md:flex">
        <div className="max-w-[60%] rounded-2xl rounded-bl-sm bg-[#f3ede4] px-4 py-2.5 text-sm text-neutral-700">
          Hi! Is the Chicago load still available?
        </div>
        <div className="max-w-[60%] self-end rounded-2xl rounded-br-sm bg-[#fc3f07] px-4 py-2.5 text-sm text-white">
          Yes — bids close Friday.
        </div>
        <div className="max-w-[60%] rounded-2xl rounded-bl-sm bg-[#f3ede4] px-4 py-2.5 text-sm text-neutral-700">
          We can pick up Thursday morning.
        </div>
        <div className="mt-2 rounded-xl border border-[#e8e0d6] px-4 py-3 text-sm text-neutral-300">Type a message…</div>
      </div>
    </div>
  );
}
