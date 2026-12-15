'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface AdminGitHubRepo {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  starsCount: number;
  forksCount: number;
  isFork: boolean;
  isArchived: boolean;
  isFeatured: boolean;
  displayOrder: number;
  lastSyncedAt: string;
}

export default function AdminGitHubPage() {
  const [repos, setRepos] = useState<AdminGitHubRepo[]>([]);
  const [username, setUsername] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const loadRepos = useCallback(async () => {
    try {
      const data = await adminRequest<AdminGitHubRepo[]>('/admin/github/repositories');
      setRepos(data);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load repositories',
      });
    }
  }, []);

  useEffect(() => {
    void loadRepos();
  }, [loadRepos]);

  const handleSync = async (event: React.FormEvent) => {
    event.preventDefault();
    setSyncing(true);
    setFeedback(null);

    try {
      const res = await adminRequest<{ username: string; syncedCount: number; repositories: AdminGitHubRepo[] }>(
        '/admin/github/sync',
        {
          method: 'POST',
          body: JSON.stringify(username.trim() ? { username: username.trim() } : {}),
        },
      );
      setRepos(res.repositories);
      setFeedback({
        type: 'success',
        text: `Synced ${res.syncedCount} public repositories from GitHub user "${res.username}".`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'GitHub sync failed',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleToggleFeatured = async (repo: AdminGitHubRepo) => {
    setFeedback(null);
    try {
      await adminRequest(`/admin/github/repositories/${repo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isFeatured: !repo.isFeatured }),
      });
      await loadRepos();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update repository',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">GitHub Integration</h1>
        <p className="mt-1 text-sm text-muted">
          Sync public repositories from GitHub and choose which ones to feature on the portfolio.
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300'
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Sync Repositories</CardTitle>
          <CardDescription>
            Leave username blank to use the backend&apos;s configured GITHUB_USERNAME.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSync} className="flex flex-wrap items-end gap-3">
            <div className="w-full max-w-xs">
              <FormField label="GitHub Username (optional)" htmlFor="gh-username">
                <Input
                  id="gh-username"
                  placeholder="JoshuaAlive"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </FormField>
            </div>
            <Button type="submit" variant="primary" disabled={syncing}>
              {syncing ? 'Syncing...' : 'Sync from GitHub'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Synced Repositories ({repos.length})</CardTitle>
          <CardDescription>Only featured, non-archived repositories appear publicly.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {repos.length === 0 ? (
            <p className="text-sm text-muted">
              No repositories synced yet. Click &quot;Sync from GitHub&quot; above.
            </p>
          ) : (
            repos.map((repo) => (
              <div
                key={repo.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold hover:text-accent"
                    >
                      {repo.fullName}
                    </a>
                    {repo.language ? <Badge variant="outline">{repo.language}</Badge> : null}
                    {repo.isFeatured ? <Badge variant="accent">Featured</Badge> : null}
                    {repo.isArchived ? <Badge variant="default">Archived</Badge> : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-muted">
                    {repo.description ?? 'No description'} · ★ {repo.starsCount} ·{' '}
                    {repo.forksCount} forks
                  </p>
                </div>

                <Button
                  variant={repo.isFeatured ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => handleToggleFeatured(repo)}
                >
                  {repo.isFeatured ? 'Unfeature' : 'Feature'}
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
