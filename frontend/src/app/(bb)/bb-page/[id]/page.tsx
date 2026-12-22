import { BbPageContent } from '@/legacy/bbPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <BbPageContent id={(await params).id} />;
}
