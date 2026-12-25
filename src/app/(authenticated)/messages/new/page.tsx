import { Suspense } from 'react';
import { NewConversationPage } from '@/features/messaging';
import { TierGate } from '@/components/TierGate';

export const metadata = {
  title: 'New Message — FullTrailerLoad',
};

export default function NewConversationRoute() {
  return (
    <TierGate feature="messages">
      <Suspense fallback={<div className="flex min-h-[300px] items-center justify-center text-sm text-neutral-400">Loading…</div>}>
        <NewConversationPage />
      </Suspense>
    </TierGate>
  );
}
