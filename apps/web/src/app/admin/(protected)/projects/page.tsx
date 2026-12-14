'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button, LinkButton } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface AdminProjectItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isFeatured: boolean;
  category: { id: string; name: string } | null;
}

interface AdminProjectsListResponse {
  items: AdminProjectItem[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export default function AdminProjectsPage() {
  const [data, setData] = useState<AdminProjectsListResponse | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadProjects = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('status', statusFilter);

      const res = await adminRequest<AdminProjectsListResponse>(`/admin/projects?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load projects',
      });
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleStatusChange = async (id: string, action: 'publish' | 'archive' | 'draft') => {
    setMessage(null);
    try {
      await adminRequest(`/admin/projects/${id}/${action}`, { method: 'POST' });
      await loadProjects();
      setMessage({ type: 'success', text: 'Project status updated.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update status',
      });
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/projects/${id}`, { method: 'DELETE' });
      await loadProjects();
      setMessage({ type: 'success', text: 'Project deleted.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete project',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-muted">
            Create, edit, publish, archive, and manage project screenshots.
          </p>
        </div>
        <LinkButton href="/admin/projects/new" variant="primary" size="md">
          + New Project
        </LinkButton>
      </div>

      {message ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300'
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>All Projects</CardTitle>
              <CardDescription>{data?.meta.total ?? 0} total projects</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="search"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-52"
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
              >
                <option value="">All Statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {data?.items.map((project) => (
            <div
              key={project.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="font-semibold hover:text-accent"
                  >
                    {project.title}
                  </Link>
                  <Badge variant={project.status === 'PUBLISHED' ? 'accent' : 'outline'}>
                    {project.status}
                  </Badge>
                  {project.isFeatured ? <Badge variant="default">Featured</Badge> : null}
                </div>
                <p className="mt-1 truncate text-xs text-muted">{project.summary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <LinkButton href={`/admin/projects/${project.id}`} variant="outline" size="sm">
                  Edit
                </LinkButton>
                {project.status !== 'PUBLISHED' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleStatusChange(project.id, 'publish')}
                  >
                    Publish
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStatusChange(project.id, 'archive')}
                  >
                    Archive
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => handleDelete(project.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {data && data.meta.totalPages > 1 ? (
            <div className="flex items-center justify-between pt-3 text-sm text-muted">
              <span>
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
