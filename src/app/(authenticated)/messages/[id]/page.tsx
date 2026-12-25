import { ConversationPage } from '@/features/messaging';
import { TierGate } from '@/components/TierGate';

export const metadata = {
  title: 'Conversation — FullTrailerLoad',
};

export default async function ConversationRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <TierGate feature="messages">
      <ConversationPage conversationId={id} />
    </TierGate>
  );
}
