import { MyPostedLoadsPage } from '@/features/marketplace/shipper';
import { TierGate } from '@/components/TierGate';

export const metadata = {
  title: 'My Posted Loads — FullTrailerLoad',
  description: 'Manage all your active and past load listings.',
};

export default function MyPostedLoadsRoute() {
  return (
    <TierGate feature="marketplace">
      <MyPostedLoadsPage />
    </TierGate>
  );
}
