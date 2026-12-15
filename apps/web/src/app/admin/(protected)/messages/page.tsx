'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface ContactMessageItem {
  id: string;
  senderName: string;
  senderEmail: string;
  company: string | null;
  subject: string;
  message: string;
  status: 'UNREAD' | 'READ' | 'ARCHIVED';
  createdAt: string;
}

interface MessagesListResponse {
  items: ContactMessageItem[];
  unreadCount: number;
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export default function AdminMessagesPage() {
  const [data, setData] = useState<MessagesListResponse | null>(null);
  const [selected, setSelected] = useState<ContactMessageItem | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const loadMessages = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '15' });
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('status', statusFilter);

      const res = await adminRequest<MessagesListResponse>(`/admin/messages?${qs.toString()}`);
      setData(res);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load messages',
      });
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const handleOpenMessage = async (msg: ContactMessageItem) => {
    setSelected(msg);
    if (msg.status === 'UNREAD') {
      try {
        const updated = await adminRequest<ContactMessageItem>(`/admin/messages/${msg.id}/read`, {
          method: 'POST',
        });
        setSelected(updated);
        await loadMessages();
      } catch {
        // non-blocking
      }
    }
  };

  const handleStatusAction = async (id: string, action: 'read' | 'unread' | 'archive') => {
    setFeedback(null);
    try {
      const updated = await adminRequest<ContactMessageItem>(`/admin/messages/${id}/${action}`, {
        method: 'POST',
      });
      if (selected?.id === id) {
        setSelected(updated);
      }
      await loadMessages();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update message status',
      });
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    try {
      await adminRequest(`/admin/messages/${id}`, { method: 'DELETE' });
      if (selected?.id === id) {
        setSelected(null);
      }
      await loadMessages();
      setFeedback({ type: 'success', text: 'Message deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete message',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">Contact Inbox</h1>
            {data ? <Badge variant="accent">{data.unreadCount} unread</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-muted">
            Review recruiter inquiries, mark read/unread, or archive messages.
          </p>
        </div>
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

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Messages ({data?.meta.total ?? 0})</CardTitle>
            <div className="mt-2 flex flex-wrap gap-2">
              <Input
                type="search"
                placeholder="Search sender or subject..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="flex-1"
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
              >
                <option value="">All</option>
                <option value="UNREAD">Unread</option>
                <option value="READ">Read</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {data?.items.length === 0 ? (
              <p className="text-sm text-muted">No messages match your filter.</p>
            ) : (
              data?.items.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => handleOpenMessage(msg)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    selected?.id === msg.id
                      ? 'border-accent bg-accent/5'
                      : 'border-border hover:bg-surface-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{msg.senderName}</span>
                    <Badge variant={msg.status === 'UNREAD' ? 'accent' : 'outline'}>
                      {msg.status}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-foreground/90">
                    {msg.subject}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">{msg.senderEmail}</p>
                </button>
              ))
            )}

            {data && data.meta.totalPages > 1 ? (
              <div className="flex items-center justify-between pt-3 text-xs text-muted">
                <span>
                  Page {data.meta.page} / {data.meta.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Prev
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

        <Card className="lg:col-span-7">
          {!selected ? (
            <CardHeader>
              <CardTitle>Message Detail</CardTitle>
              <CardDescription>Select a message from the list to read its contents.</CardDescription>
            </CardHeader>
          ) : (
            <>
              <CardHeader className="border-b border-border">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{selected.subject}</CardTitle>
                      <Badge variant={selected.status === 'UNREAD' ? 'accent' : 'outline'}>
                        {selected.status}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1">
                      From {selected.senderName} ({selected.senderEmail})
                      {selected.company ? ` · ${selected.company}` : ''}
                    </CardDescription>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selected.status !== 'READ' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusAction(selected.id, 'read')}
                      >
                        Mark Read
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusAction(selected.id, 'unread')}
                      >
                        Mark Unread
                      </Button>
                    )}
                    {selected.status !== 'ARCHIVED' ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleStatusAction(selected.id, 'archive')}
                      >
                        Archive
                      </Button>
                    ) : null}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(selected.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="whitespace-pre-line text-sm leading-7 text-foreground/90">
                  {selected.message}
                </p>
                <p className="mt-6 text-xs text-muted">
                  Received: {new Date(selected.createdAt).toLocaleString()}
                </p>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
