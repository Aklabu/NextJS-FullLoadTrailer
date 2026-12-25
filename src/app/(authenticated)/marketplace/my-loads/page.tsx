import { MyPostedLoadsPage } from '@/features/marketplace/shipper';

export const metadata = {
  title: 'My Posted Loads — FullTrailerLoad',
  description: 'Manage all your active and past load listings.',
};

// Locked for non-Marketplace accounts by marketplace/layout.tsx
export default function MyPostedLoadsRoute() {
  return <MyPostedLoadsPage />;
}
