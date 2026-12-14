import { Suspense } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { PageSkeleton } from '@/components/ui/skeleton';

export const instant = false;

export default function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
