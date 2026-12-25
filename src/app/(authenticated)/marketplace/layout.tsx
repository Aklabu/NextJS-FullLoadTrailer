import { TierGate } from '@/components/TierGate';

// Every /marketplace/* page is Tier 2 (Marketplace) only, and only once an admin has verified
// the account after payment. Everyone else sees the locked preview.
export default function MarketplaceLayout({ children }: { children: React.ReactNode }) {
  return <TierGate feature="marketplace">{children}</TierGate>;
}
