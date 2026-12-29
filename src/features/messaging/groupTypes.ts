export type GroupMessageAttachment = {
  id: string;
  name: string;
  url: string;
  // 'image' renders inline; 'file' renders as a download link
  type: 'image' | 'file';
  size?: number; // bytes
};

export type GroupMessage = {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'shipper' | 'broker' | 'carrier';
  body: string;
  attachments: GroupMessageAttachment[];
  sentAt: string;
  status: 'sent' | 'sending' | 'error';
};

// Strong role colors shared by every avatar, badge and hover card in the chats
export const ROLE_COLORS: Record<string, string> = {
  shipper: '#9b19f5',   // purple — moving company
  broker: '#ff6a00',    // orange — household goods broker
  carrier: '#ec0c8c',   // magenta — carrier
};

export { ROLE_LABELS } from '@/lib/roles';
