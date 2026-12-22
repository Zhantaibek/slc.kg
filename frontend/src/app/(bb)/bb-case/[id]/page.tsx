import { CaseContentArea } from '@/legacy/bbPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <CaseContentArea id={(await params).id} />;
}
