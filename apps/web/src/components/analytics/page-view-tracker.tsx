'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { getClientApiBaseUrl } from '@/lib/admin-api';

export function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || lastTrackedPath.current === pathname) {
      return;
    }

    lastTrackedPath.current = pathname;

    const apiUrl = getClientApiBaseUrl();
    const isProjectDetail =
      pathname.startsWith('/projects/') && pathname.split('/').filter(Boolean).length === 2;
    const projectSlug = isProjectDetail ? pathname.split('/').filter(Boolean)[1] : undefined;

    const sendEvent = (eventType: 'PAGE_VIEW' | 'PROJECT_VIEW', slug?: string) => {
      void fetch(`${apiUrl}/public/analytics/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType,
          path: pathname,
          ...(slug ? { projectSlug: slug } : {}),
          ...(typeof document !== 'undefined' && document.referrer
            ? { referrer: document.referrer }
            : {}),
        }),
        keepalive: true,
      }).catch(() => {});
    };

    sendEvent('PAGE_VIEW');
    if (projectSlug) {
      sendEvent('PROJECT_VIEW', projectSlug);
    }
  }, [pathname]);

  return null;
}
