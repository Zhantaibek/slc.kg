import { PostContentArea } from '@/legacy/bbPage';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PostContentArea id={(await params).id} />;
}
