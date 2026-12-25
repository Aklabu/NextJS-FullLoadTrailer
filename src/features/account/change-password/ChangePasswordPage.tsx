'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChangePasswordForm } from './ChangePasswordForm';

// Direct-link fallback for /profile/change-password. The Profile page opens the same form in a modal.
export default function ChangePasswordPage() {
  const router = useRouter();

  return (
    <div className="page-container py-10">
      <div className="mx-auto max-w-[480px]">
        <div className="mb-8">
          <Link href="/profile" className="mb-5 flex items-center gap-1.5 text-sm text-neutral-400 hover:text-neutral-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back to profile
          </Link>
          <h1 className="text-[clamp(22px,3vw,28px)] font-normal text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Change password
          </h1>
          <p className="mt-1 text-sm text-neutral-500">Choose a strong password you haven&apos;t used before.</p>
        </div>

        <div className="rounded-2xl border border-[#e8e0d6] bg-white p-7 shadow-sm">
          <ChangePasswordForm onDone={() => router.push('/profile')} doneLabel="Back to profile" />
        </div>
      </div>
    </div>
  );
}
