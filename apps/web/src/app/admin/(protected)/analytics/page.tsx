'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface AnalyticsSummary {
  range: { from: string; to: string };
  totals: {
    pageViews: number;
    projectViews: number;
    cvDownloads: number;
    totalEvents: number;
  };
  topPages: { path: string; views: number }[];
  popularProjects: { id: string; title: string; slug: string; views: number }[];
  cvDownloadsByVersion: { id: string; title: string; versionLabel: string; downloads: number }[];
  devices: { deviceType: string; count: number }[];
}

function daysAgoIso(days: number): string {
  const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

export default function AdminAnalyticsPage() {
  const [from, setFrom] = useState(() => daysAgoIso(29));
  const [to, setTo] = useState(() => daysAgoIso(0));
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async (fromDate: string, toDate: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (fromDate) qs.set('from', fromDate);
      if (toDate) qs.set('to', toDate);
      const data = await adminRequest<AnalyticsSummary>(
        `/admin/analytics/summary?${qs.toString()}`,
      );
      setSummary(data);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary(from, to);
  }, [from, to, loadSummary]);

  const applyPreset = (days: number) => {
    const nextFrom = daysAgoIso(days);
    const nextTo = daysAgoIso(0);
    setFrom(nextFrom);
    setTo(nextTo);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Portfolio Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Privacy-conscious engagement metrics without storing personal visitor identifiers.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Date Range</CardTitle>
          <CardDescription>Filter overview totals and reports by date.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <FormField label="From" htmlFor="analytics-from">
            <Input
              id="analytics-from"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </FormField>
          <FormField label="To" htmlFor="analytics-to">
            <Input
              id="analytics-to"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </FormField>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => applyPreset(6)}>
              Last 7 days
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset(29)}>
              Last 30 days
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset(89)}>
              Last 90 days
            </Button>
          </div>
        </CardContent>
      </Card>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Page Views', value: summary?.totals.pageViews ?? 0 },
          { label: 'Project Views', value: summary?.totals.projectViews ?? 0 },
          { label: 'CV Downloads', value: summary?.totals.cvDownloads ?? 0 },
          { label: 'Total Events', value: summary?.totals.totalEvents ?? 0 },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle className="text-3xl">{loading ? '—' : stat.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Popular Projects</CardTitle>
            <CardDescription>Most viewed published projects in range.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!summary || summary.popularProjects.length === 0 ? (
              <p className="text-sm text-muted">No project views recorded in this range.</p>
            ) : (
              summary.popularProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <span className="font-medium">{proj.title}</span>
                  <Badge variant="accent">{proj.views} views</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>CV Downloads by Version</CardTitle>
            <CardDescription>Resume download activity in range.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!summary || summary.cvDownloadsByVersion.length === 0 ? (
              <p className="text-sm text-muted">No CV downloads recorded in this range.</p>
            ) : (
              summary.cvDownloadsByVersion.map((cv) => (
                <div
                  key={cv.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <div>
                    <span className="font-medium">{cv.title}</span>
                    <span className="ml-2 text-xs text-muted">({cv.versionLabel})</span>
                  </div>
                  <Badge variant="accent">{cv.downloads} downloads</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Pages</CardTitle>
            <CardDescription>Most visited public routes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!summary || summary.topPages.length === 0 ? (
              <p className="text-sm text-muted">No page views recorded in this range.</p>
            ) : (
              summary.topPages.map((page) => (
                <div
                  key={page.path}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <code className="text-xs">{page.path}</code>
                  <Badge variant="outline">{page.views} views</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Device Breakdown</CardTitle>
            <CardDescription>Coarse device categories without fingerprinting.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!summary || summary.devices.length === 0 ? (
              <p className="text-sm text-muted">No device data recorded in this range.</p>
            ) : (
              summary.devices.map((dev) => (
                <div
                  key={dev.deviceType}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <span className="capitalize">{dev.deviceType}</span>
                  <Badge variant="default">{dev.count}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
