'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { adminRequest, type AdminUser } from '@/lib/admin-api';

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin' },
  { label: 'Profile & Links', href: '/admin/profile' },
  { label: 'Skills', href: '/admin/skills' },
  { label: 'Projects', href: '/admin/projects' },
  { label: 'Experience & Edu', href: '/admin/background' },
  { label: 'CV / Resumes', href: '/admin/resumes' },
  { label: 'Messages', href: '/admin/messages' },
  { label: 'Analytics', href: '/admin/analytics' },
  { label: 'GitHub', href: '/admin/github' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    adminRequest<{ admin: AdminUser }>('/auth/me')
      .then((data) => {
        if (active) {
          setAdmin(data.admin);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          router.replace('/admin/login');
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      await adminRequest('/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-base font-bold tracking-tight">
              Portfolio Admin
            </Link>
            {admin ? (
              <span className="hidden text-xs text-muted sm:inline">
                Signed in as {admin.name}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="text-xs font-medium text-muted hover:text-foreground"
            >
              View Public Site &rarr;
            </Link>
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="w-full shrink-0 lg:w-56">
          <nav aria-label="Admin navigation" className="flex flex-wrap gap-1.5 lg:flex-col">
            {ADMIN_NAV.map((item) => {
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted hover:bg-surface-muted hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          {checking ? (
            <div className="space-y-6">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-72 w-full rounded-2xl" />
            </div>
          ) : null}
          <div className={checking ? 'hidden' : undefined}>{children}</div>
        </main>
      </div>
    </div>
  );
}
