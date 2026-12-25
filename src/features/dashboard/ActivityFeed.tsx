import Link from 'next/link';
import type { RecentActivity } from './api/dashboardApi';

interface ActivityFeedProps {
  activities: RecentActivity[];
}

const activityStyles: Record<RecentActivity['type'], { icon: string; bg: string; ring: string }> = {
  bid: { icon: '⚡', bg: 'bg-[#fff4ec]', ring: 'border-[#f0c896]' },
  booking: { icon: '✅', bg: 'bg-emerald-50', ring: 'border-emerald-200' },
  message: { icon: '💬', bg: 'bg-sky-50', ring: 'border-sky-200' },
  notification: { icon: '🔔', bg: 'bg-[#f6efe6]', ring: 'border-[#e8e0d6]' },
};

export function ActivityFeed({ activities }: ActivityFeedProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-[#f0ece6] px-6 py-4">
        <div>
          <h2 className="text-base font-bold text-[#1a1a2e]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Recent activity
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400">Your latest bids, bookings and messages</p>
        </div>
        <Link
          href="/notifications"
          className="text-xs font-semibold text-[#fc3f07] underline-offset-2 hover:text-[#d93506] hover:underline"
        >
          View all →
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f0c896] bg-[#fff4ec] text-2xl" aria-hidden="true">
            📭
          </span>
          <p className="mt-4 text-sm font-semibold text-neutral-700">No recent activity</p>
          <p className="mt-1 max-w-[280px] text-xs text-neutral-400">
            New bids, bookings and messages will show up here as they happen.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#f0ece6]">
          {activities.map((activity) => (
            <li key={activity.id}>
              <ActivityItem activity={activity} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ActivityItem({ activity }: { activity: RecentActivity }) {
  const style = activityStyles[activity.type] ?? activityStyles.notification;
  const content = (
    <div className={`flex items-start gap-4 px-6 py-4 transition-colors ${activity.link ? 'hover:bg-[#fffaf5]' : ''}`}>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-base ${style.bg} ${style.ring}`}
        role="img"
        aria-label={activity.type}
      >
        {style.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="truncate text-sm font-semibold text-neutral-900">{activity.title}</p>
          <span className="shrink-0 text-[11px] text-neutral-400">{formatTimestamp(activity.timestamp)}</span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-sm text-neutral-500">{activity.description}</p>
      </div>
    </div>
  );

  if (activity.link) {
    return (
      <Link href={activity.link} className="block">
        {content}
      </Link>
    );
  }

  return content;
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
