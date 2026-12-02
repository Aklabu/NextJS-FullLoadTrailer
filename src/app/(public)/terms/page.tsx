import LegalPage from '@/features/public/legal/LegalPage';
import { termsContent } from '@/features/public/legal/terms-content';

export const metadata = {
  title: 'Terms & Conditions — FullTrailerLoad',
  description: 'Read the FullTrailerLoad Terms & Conditions.',
};

export default function TermsRoute() {
  return <LegalPage {...termsContent} />;
}
