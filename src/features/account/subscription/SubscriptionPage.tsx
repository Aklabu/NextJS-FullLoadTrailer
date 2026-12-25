'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getMe, requestUpgrade } from '@/features/auth/api/authApi';
import { ApiError } from '@/lib/api/client';
import type { UserTier } from '@/lib/types/auth';

const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' };

// ── Tiers ────────────────────────────────────────────────────────────────────
// Order matters: index = rank, used to decide which plans are upgrades.
const TIERS: {
  id: UserTier;
  code: string;
  name: string;
  featured?: boolean;
  highlights: string[];
}[] = [
  {
    id: 'bulletin_board',
    code: 'Tier 1A',
    name: 'Free',
    highlights: [
      'Browse opportunities',
      'Community bulletin board',
      'Search and filter listings',
      'Basic member screening',
      'DOT / MC information (view only)',
    ],
  },
  {
    id: 'bulletin_plus',
    code: 'Tier 1B',
    name: 'Bulletin Plus',
    highlights: [
      'Everything in Free',
      'Post loads and trucks (higher limits)',
      'Priority placement',
      'Private messaging',
      'Basic insurance verification (COI)',
    ],
  },
  {
    id: 'full_marketplace',
    code: 'Tier 2',
    name: 'Marketplace',
    featured: true,
    highlights: [
      'Everything in Bulletin Plus',
      'Unlimited loads and trucks',
      'Full DOT / MC and third-party verification',
      'Advanced insurance verification (COI)',
      'Bidding, counteroffers and carrier / mover matching',
      'Job confirmations, documents and closing sheets',
    ],
  },
];

// ── Feature breakdown ────────────────────────────────────────────────────────
// true = included, false = not included, string = included with that detail
type Cell = boolean | string;
const BREAKDOWN: { group: string; rows: { feature: string; values: [Cell, Cell, Cell] }[] }[] = [
  {
    group: 'Community & Posting',
    rows: [
      { feature: 'Browse opportunities', values: [true, true, true] },
      { feature: 'Community bulletin board', values: [true, true, true] },
      { feature: 'Post loads and trucks', values: [false, 'Higher limits', 'Unlimited'] },
      { feature: 'Search and filter listings', values: [true, true, true] },
      { feature: 'Priority placement', values: [false, true, true] },
      { feature: 'Private messaging', values: [false, true, true] },
    ],
  },
  {
    group: 'Verification & Screening',
    rows: [
      { feature: 'Basic member screening', values: [true, true, true] },
      { feature: 'DOT / MC information', values: ['View only', 'View only', 'Full verification'] },
      { feature: 'Insurance verification (COI)', values: [false, 'Basic', 'Advanced'] },
      { feature: 'Third-party verification', values: [false, false, true] },
    ],
  },
  {
    group: 'Marketplace Features',
    rows: [
      { feature: 'Structured load listings', values: [false, false, true] },
      { feature: 'Bidding and counteroffers', values: [false, false, true] },
      { feature: 'Carrier / mover matching', values: [false, false, true] },
      { feature: 'Job confirmations', values: [false, false, true] },
      { feature: 'Document management', values: [false, false, true] },
      { feature: 'Closing sheets', values: [false, false, true] },
    ],
  },
];

function CheckIcon({ className = 'text-[#fc3f07]' }: { className?: string }) {
  return (
    <svg className={`h-4 w-4 shrink-0 ${className}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}

function ValueCell({ value, featured }: { value: Cell; featured: boolean }) {
  if (value === true) {
    return (
      <span className="inline-flex justify-center" aria-label="Included">
        <CheckIcon className={featured ? 'text-[#fc3f07]' : 'text-emerald-500'} />
      </span>
    );
  }
  if (value === false) {
    return <span className="text-neutral-300" aria-label="Not included">—</span>;
  }
  return (
    <span className={`text-xs font-semibold ${featured ? 'text-[#d93506]' : 'text-neutral-600'}`}>{value}</span>
  );
}

export default function SubscriptionPage() {
  const router = useRouter();
  const [currentTier, setCurrentTier] = useState<UserTier | null>(null);
  const [upgradeTarget, setUpgradeTarget] = useState<(typeof TIERS)[number] | null>(null);
  const [requestState, setRequestState] = useState<'idle' | 'sending' | 'error'>('idle');
  const [requestError, setRequestError] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  function closeUpgrade() {
    if (requestState === 'sending') return;
    setUpgradeTarget(null);
    setRequestState('idle');
    setRequestError('');
  }

  // Emails the FTL team; the plan (and contract) only follow after FTL reviews the request
  async function submitUpgrade() {
    if (!upgradeTarget || upgradeTarget.id === 'bulletin_board') return;
    setRequestState('sending');
    setRequestError('');
    try {
      await requestUpgrade(upgradeTarget.id);
      setUpgradeTarget(null);
      setRequestState('idle');
      setRequestSent(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setRequestState('error');
      setRequestError(err instanceof ApiError ? err.message : 'Unable to connect. Check your internet and try again.');
    }
  }

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((res) => {
        if (!cancelled) setCurrentTier(res.data.tier);
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          router.push('/auth/login');
          return;
        }
        // Unknown failure — show the page as Free so the comparison is still usable
        if (!cancelled) setCurrentTier('bulletin_board');
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const currentRank = TIERS.findIndex((t) => t.id === currentTier);
  const current = currentRank >= 0 ? TIERS[currentRank] : null;

  // ── Confirmation page after a successful upgrade request ──
  if (requestSent) {
    return (
      <div className="page-container py-16">
        <div className="mx-auto max-w-[560px] rounded-2xl border border-[#e8e0d6] bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="text-[clamp(24px,3vw,30px)] font-normal leading-tight text-neutral-900" style={SERIF}>
            Thank You! Your Upgrade Request Has Been Received.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-neutral-600">
            Our team will review your request and contact you by email within one business day.
          </p>
          <p className="mt-3 text-sm font-medium text-neutral-800">Thank you for choosing FullTrailerLoad!</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d93506]"
              style={{ background: '#fc3f07' }}
            >
              Go to dashboard
            </Link>
            <button
              type="button"
              onClick={() => setRequestSent(false)}
              className="rounded-xl border border-[#e0d5c8] bg-white px-6 py-3 text-sm font-semibold text-neutral-600 transition-colors hover:border-[#fc3f07] hover:text-[#fc3f07]"
            >
              Back to plans
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container space-y-8 py-10">

      {/* Header */}
      <div>
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
          <span className="h-1 w-1 rounded-full bg-[#fc3f07]" aria-hidden="true" />
          ACCOUNT PLAN
        </span>
        <h1 className="mt-3 text-[clamp(22px,3vw,28px)] font-normal text-neutral-900" style={SERIF}>
          Subscription &amp; Tier
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage your plan and access level.
          {current && (
            <>
              {' '}You&apos;re on <span className="font-semibold text-neutral-800">{current.code} · {current.name}</span>.
            </>
          )}
        </p>
      </div>

      {/* Plan cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {TIERS.map((tier, rank) => {
          const isCurrent = tier.id === currentTier;
          const isUpgrade = currentTier !== null && rank > currentRank;
          return (
            <div
              key={tier.id}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${
                isCurrent
                  ? 'border-[#fc3f07] ring-2 ring-[#fc3f07]/15'
                  : tier.featured
                    ? 'border-[#f0c896]'
                    : 'border-[#e8e0d6]'
              }`}
            >
              {tier.featured && (
                <span className="absolute -top-3 right-5 rounded-full bg-[#fc3f07] px-3 py-1 text-[10px] font-bold uppercase tracking-[1px] text-white shadow-sm">
                  ★ Most complete
                </span>
              )}

              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className={`text-xs font-bold uppercase tracking-[1px] ${tier.featured ? 'text-[#d93506]' : 'text-neutral-400'}`}>
                    {tier.featured ? '★ ' : ''}{tier.code}
                  </p>
                  <p className="mt-1 text-xl font-normal text-neutral-900" style={SERIF}>{tier.name}</p>
                </div>
                {isCurrent && (
                  <span className="shrink-0 rounded-full bg-[#fff4ec] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[1px] text-[#d93506]">
                    Current plan
                  </span>
                )}
              </div>

              <ul className="flex-1 space-y-2.5">
                {tier.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <CheckIcon className="mt-0.5 text-[#fc3f07]" /> {h}
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                {currentTier === null ? (
                  <div className="h-[42px] animate-pulse rounded-xl bg-[#f3ede4]" aria-hidden="true" />
                ) : isCurrent ? (
                  <div className="flex h-[42px] items-center justify-center rounded-xl border border-[#e8e0d6] bg-[#fdf6ee] text-sm font-semibold text-neutral-500">
                    Your current plan
                  </div>
                ) : isUpgrade ? (
                  <button
                    type="button"
                    onClick={() => setUpgradeTarget(tier)}
                    className={`flex h-[42px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
                      tier.featured
                        ? 'bg-[#fc3f07] text-white hover:bg-[#d93506]'
                        : 'border border-[#fc3f07] text-[#fc3f07] hover:bg-[#fff4ec]'
                    }`}
                  >
                    Upgrade to {tier.name} →
                  </button>
                ) : (
                  <div className="flex h-[42px] items-center justify-center text-xs text-neutral-400">
                    Included in your plan
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full feature breakdown */}
      <div className="overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white shadow-sm">
        <div className="px-6 pb-4 pt-6">
          <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">Tier comparison</p>
          <h2 className="mt-1 text-xl font-normal text-neutral-900" style={SERIF}>Full Feature Breakdown</h2>
          <p className="mt-1 text-sm text-neutral-500">Compare access levels and capabilities across all three tiers.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm" aria-label="Full feature breakdown">
            <thead>
              <tr className="border-t border-[#e8e0d6] bg-[#fdf6ee]">
                <th className="w-[40%] px-6 py-3 text-left text-xs font-semibold uppercase tracking-[1px] text-neutral-400">
                  Feature
                </th>
                {TIERS.map((t) => (
                  <th
                    key={t.id}
                    className={`px-4 py-3 text-center ${t.featured ? 'bg-[#fff4ec]' : ''}`}
                  >
                    <span className={`block text-[11px] font-bold uppercase tracking-[1px] ${t.featured ? 'text-[#d93506]' : 'text-neutral-400'}`}>
                      {t.featured ? '★ ' : ''}{t.code}
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold text-neutral-800">{t.name}</span>
                    {t.id === currentTier && (
                      <span className="mt-1 inline-block rounded-full bg-[#fc3f07] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[1px] text-white">
                        You
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            {BREAKDOWN.map((section, s) => (
              <tbody key={section.group}>
                <tr className="border-t border-[#e8e0d6]">
                  <th
                    colSpan={4}
                    scope="colgroup"
                    className="bg-[#fafaf8] px-6 py-2.5 text-left text-[11px] font-bold uppercase tracking-[1.5px] text-neutral-500"
                  >
                    <span className="mr-2 text-[#fc3f07]">{s + 1}.</span>{section.group}
                  </th>
                </tr>
                {section.rows.map((row) => (
                  <tr key={row.feature} className="border-t border-[#f0ece6]">
                    <td className="px-6 py-3 text-neutral-700">{row.feature}</td>
                    {row.values.map((v, i) => (
                      <td
                        key={i}
                        className={`px-4 py-3 text-center ${TIERS[i].featured ? 'bg-[#fffaf5]' : ''}`}
                      >
                        <ValueCell value={v} featured={!!TIERS[i].featured} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e0d6] px-6 py-4">
          <span className="text-xs text-neutral-400">Pricing values are TBD — contact us for current rates.</span>
          <Link href="/pricing" className="text-xs font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">
            View full pricing →
          </Link>
        </div>
      </div>

      {/* Billing history */}
      <div className="rounded-2xl border border-[#e8e0d6] bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-neutral-800" style={SERIF}>
          Billing history
        </h2>
        {current ? (
          <div className="divide-y divide-[#f0ece6]">
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-neutral-800">{current.code} — {current.name}</p>
                <p className="text-xs text-neutral-400">Current plan</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-neutral-700">
                  {current.id === 'bulletin_board' ? 'Free' : '—'}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">Active</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-neutral-400">No billing history yet.</p>
        )}
        <p className="mt-4 text-xs text-neutral-400">
          Payments are pending final client confirmation. Contact{' '}
          <Link href="/contact" className="text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">support</Link>
          {' '}for billing inquiries.
        </p>
      </div>

      {/* Upgrade confirmation modal */}
      {upgradeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
          role="dialog" aria-modal="true" aria-label={`Upgrade to ${upgradeTarget.name}`}
        >
          <div className="w-full max-w-[440px] rounded-2xl border border-[#e8e0d6] bg-white p-7 shadow-2xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-2xl" style={{ background: '#fff0e0' }} aria-hidden="true">
              🚀
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[1px] text-[#d93506]">{upgradeTarget.code}</p>
            <h3 className="mb-3 mt-1 text-xl font-normal text-neutral-900" style={SERIF}>
              Upgrade to {upgradeTarget.name}
            </h3>
            <ul className="mb-5 space-y-2">
              {upgradeTarget.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-neutral-600">
                  <CheckIcon className="mt-0.5 text-[#fc3f07]" /> {h}
                </li>
              ))}
            </ul>
            <p className="mb-6 text-sm leading-relaxed text-neutral-500">
              Our team will contact you to confirm pricing and complete the upgrade.
            </p>
            {requestState === 'error' && (
              <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">
                {requestError}
              </p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeUpgrade}
                disabled={requestState === 'sending'}
                className="flex-1 rounded-xl border border-[#e0d5c8] py-3 text-sm font-semibold text-neutral-600 transition-colors hover:border-[#fc3f07] hover:text-[#fc3f07]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitUpgrade}
                disabled={requestState === 'sending'}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-colors hover:enabled:bg-[#d93506] disabled:cursor-not-allowed disabled:opacity-70"
                style={{ background: '#fc3f07' }}
              >
                {requestState === 'sending' ? 'Sending…' : 'Request upgrade →'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
