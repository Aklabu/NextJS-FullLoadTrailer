'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StatCard } from './StatCard';
import { QuickActionCard } from './QuickActionCard';
import { ActivityFeed } from './ActivityFeed';
import { getRoleConfig } from './roleConfig';
import { getDashboardData, type DashboardStats, type RecentActivity } from './api/dashboardApi';
import { getMe } from '@/features/auth/api/authApi';
import { ApiError } from '@/lib/api/client';
import { roleLabel } from '@/lib/roles';
import type { UserRole, UserTier, VerificationStatus } from '@/lib/types/auth';

const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' };

interface DashboardUser {
  role: UserRole;
  tier: UserTier;
  verificationStatus: VerificationStatus;
  companyName: string;
}

const TIER_LABELS: Record<UserTier, string> = {
  bulletin_board: 'Free',
  bulletin_plus: 'Bulletin Plus',
  full_marketplace: 'Marketplace',
};

const STATUS_STYLES: Record<VerificationStatus, { label: string; dot: string; text: string }> = {
  verified: { label: 'Verified', dot: 'bg-emerald-400', text: 'text-emerald-300' },
  pending: { label: 'Pending', dot: 'bg-amber-400', text: 'text-amber-300' },
  basic: { label: 'Basic', dot: 'bg-sky-400', text: 'text-sky-300' },
  needs_info: { label: 'Needs info', dot: 'bg-amber-400', text: 'text-amber-300' },
  rejected: { label: 'Rejected', dot: 'bg-red-400', text: 'text-red-300' },
  unverified: { label: 'Unverified', dot: 'bg-neutral-400', text: 'text-neutral-300' },
};

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardContent() {
  const router = useRouter();
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [stats, setStats] = useState<DashboardStats>({});
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // Load user profile
        const userRes = await getMe();
        const userData = userRes.data;
        setUser({
          role: userData.role,
          tier: userData.tier,
          verificationStatus: userData.verification_status,
          companyName: userData.name,
        });

        // Load dashboard data based on role
        const dashData = await getDashboardData(userData.role);
        setStats(dashData.stats);
        setActivities(dashData.recent_activity);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          router.push('/auth/login');
        }
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  if (loading) return <DashboardSkeleton />;
  if (!user) return null;

  const roleConfig = getRoleConfig(user.role);
  const statCards = getStatCards(user.role, stats);
  const [primaryAction, ...otherActions] = roleConfig.quickActions;
  const status = STATUS_STYLES[user.verificationStatus] ?? STATUS_STYLES.unverified;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="page-container space-y-6 py-8">
      {/* ── Welcome banner ── */}
      <section
        className="relative overflow-hidden rounded-3xl px-6 py-8 shadow-[0_20px_50px_rgba(7,25,36,0.18)] sm:px-10 sm:py-10"
        style={{
          background:
            'radial-gradient(circle at 90% 0%, rgba(252,63,7,0.28), transparent 42%), radial-gradient(circle at 0% 100%, rgba(56,128,160,0.25), transparent 45%), rgb(7,25,36)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse at 70% 50%, #000 20%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 70% 50%, #000 20%, transparent 70%)',
          }}
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[1.5px] text-white/50">{today}</p>
            <h1 className="mt-2 text-[clamp(24px,3vw,36px)] font-bold leading-tight text-white" style={SERIF}>
              {timeGreeting()}, <span className="text-[#ff7a45]">{user.companyName}</span>
            </h1>
            <p className="mt-2 text-sm text-white/65">{roleConfig.greeting}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                {roleLabel(user.role)}
              </span>
              <span className="rounded-full border border-[#fc3f07]/40 bg-[#fc3f07]/15 px-3 py-1 text-xs font-semibold text-[#ff9a6b]">
                {TIER_LABELS[user.tier] ?? user.tier} plan
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold ${status.text}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
                {status.label}
              </span>
            </div>
          </div>

          {primaryAction && (
            <Link
              href={primaryAction.href}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#fc3f07] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(252,63,7,0.4)] transition-all hover:-translate-y-0.5 hover:bg-[#d93506] lg:self-auto"
            >
              <span aria-hidden="true">{primaryAction.icon}</span>
              {primaryAction.label}
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      </section>

      {/* ── Stats ── */}
      <section aria-label="Overview" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      {/* ── Quick actions (wide) + activity (narrow) ── */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-[#e8e0d6] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#1a1a2e]" style={SERIF}>Quick actions</h2>
            <p className="mt-0.5 text-xs text-neutral-400">Jump straight to what you do most</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {otherActions.map((action) => (
                <QuickActionCard key={action.href} action={{ ...action, variant: 'secondary' }} />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#f0c896] bg-[#fff8f1] p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">Your account</p>
                <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-neutral-500">Plan</dt>
                    <dd className="font-semibold text-neutral-800">{TIER_LABELS[user.tier] ?? user.tier}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500">Verification</dt>
                    <dd className="font-semibold text-neutral-800">{status.label}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-500">Role</dt>
                    <dd className="font-semibold text-neutral-800">{roleLabel(user.role)}</dd>
                  </div>
                </dl>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  href="/subscription"
                  className="rounded-lg bg-[#fc3f07] px-4 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#d93506]"
                >
                  Manage plan
                </Link>
                <Link
                  href="/profile"
                  className="rounded-lg border border-[#e0d5c8] bg-white px-4 py-2 text-center text-xs font-semibold text-neutral-700 transition-colors hover:border-[#fc3f07] hover:text-[#fc3f07]"
                >
                  View profile
                </Link>
              </div>
            </div>
          </div>
        </div>

        <aside>
          <ActivityFeed activities={activities} />
        </aside>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="page-container space-y-6 py-8" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-48 animate-pulse rounded-3xl bg-[#e9dfd3]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#efe6db]" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-2xl bg-[#efe6db] lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl bg-[#efe6db]" />
      </div>
    </div>
  );
}

function getStatCards(role: UserRole, stats: DashboardStats) {
  if (role === 'carrier') {
    return [
      { label: 'Active Bids', value: stats.active_bids_count ?? 0, icon: '⚡' },
      { label: 'Won Bids', value: stats.won_bids ?? 0, icon: '🎯' },
      { label: 'Unread Notifications', value: stats.unread_notifications ?? 0, icon: '🔔' },
      { label: 'Messages', value: 0, icon: '💬' }, // TODO: add when messaging API supports count
    ];
  }

  // Moving company / broker stats
  return [
    { label: 'Total Loads', value: stats.total_loads ?? 0, icon: '📦' },
    { label: 'Active Bids', value: stats.active_bids ?? 0, icon: '⚡' },
    { label: 'Booked', value: stats.booked_loads ?? 0, icon: '✅' },
    { label: 'Completed', value: stats.completed_loads ?? 0, icon: '🏁' },
  ];
}
