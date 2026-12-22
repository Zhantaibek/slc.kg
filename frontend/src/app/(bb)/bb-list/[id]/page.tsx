import { ListContentArea } from '@/legacy/bbPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ListContentArea id={(await params).id} />;
}
