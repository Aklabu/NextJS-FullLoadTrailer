import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAccessToken } from '@/lib/api/tokens';
import { API_BASE } from '@/lib/api/client';
import HeroSection from '@/features/public/homepage/HeroSection';
import StatsBar from '@/features/public/homepage/StatsBar';
import MethodologySection from '@/features/public/homepage/MethodologySection';
import TrustSection from '@/features/public/homepage/TrustSection';
import FaqSection from '@/features/public/homepage/FaqSection';

export const metadata: Metadata = {
  title: 'FullTrailerLoad — Full Trailer Loads. Real Carriers. Zero Friction.',
  description:
    'Move beyond static bulletin boards. FullTrailerLoad connects verified moving companies, carriers, and household goods brokers through transparent bidding, binding rate confirmations, and vetted carrier trust.',
};

// True only if the access-token cookie belongs to a live session. Checked against the API
// (not just "cookie exists") so a stale or revoked token can't bounce the user to /dashboard.
async function hasValidSession(): Promise<boolean> {
  const token = getAccessToken((await cookies()).toString());
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}/api/accounts/me/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default async function HomePage() {
  // Signed-in users land on their dashboard instead of the marketing homepage
  if (await hasValidSession()) redirect('/dashboard');

  return (
    <div className="min-h-screen bg-[#fdf6ee]">
      <div className="site-container pt-8">
        <HeroSection />
      </div>
      <StatsBar />
      <MethodologySection />
      <TrustSection />
      <FaqSection />
    </div>
  );
}
