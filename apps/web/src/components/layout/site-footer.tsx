import Link from 'next/link';
import { PUBLIC_NAV_ITEMS } from '@/lib/navigation';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="text-sm font-semibold text-foreground">Joshua Omotosho</p>
          <p className="mt-1 text-xs text-muted">
            Full-Stack Software Engineer — Built with Next.js, NestJS &amp; PostgreSQL.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-muted">&copy; 2026 Joshua Omotosho. All rights reserved.</p>
      </div>
    </footer>
  );
}
