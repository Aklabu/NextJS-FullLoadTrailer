import { Suspense } from 'react';
import { PostCapacityPage } from '@/features/marketplace/carrier';

export const metadata = {
  title: 'Post Capacity — FullTrailerLoad',
  description: 'Advertise your available trailer space to moving companies and household goods brokers.',
};

export default function PostCapacityRoute() {
  return (
    <Suspense>
      <PostCapacityPage />
    </Suspense>
  );
}
