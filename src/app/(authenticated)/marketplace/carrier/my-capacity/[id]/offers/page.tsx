import { CapacityOffersPage } from '@/features/marketplace/carrier';

export const metadata = {
  title: 'Truck Offers — FullTrailerLoad',
  description: 'View offers from moving companies and household goods brokers interested in your truck posting.',
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CapacityOffersRoute({ params }: Props) {
  const { id } = await params;
  return <CapacityOffersPage id={id} />;
}
