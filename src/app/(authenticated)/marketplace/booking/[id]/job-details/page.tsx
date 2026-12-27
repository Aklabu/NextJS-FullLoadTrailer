import { JobDetailsFormPage } from '@/features/marketplace/shipper';

export const metadata = {
  title: 'Job Details — FullTrailerLoad',
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailsRoute({ params }: Props) {
  const { id } = await params;
  return <JobDetailsFormPage id={id} />;
}
