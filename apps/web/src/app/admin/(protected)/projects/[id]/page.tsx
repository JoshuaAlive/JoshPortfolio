import { Suspense } from 'react';
import { ProjectEditor } from '@/components/admin/project-editor';
import { PageSkeleton } from '@/components/ui/skeleton';

async function EditProjectContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectEditor projectId={id} />;
}

export default function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProjectContent params={params} />
    </Suspense>
  );
}
