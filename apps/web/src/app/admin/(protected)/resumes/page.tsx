'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input } from '@/components/ui/form-field';
import { AdminApiError, adminRequest, getClientApiBaseUrl } from '@/lib/admin-api';

interface ResumeVersion {
  id: string;
  title: string;
  versionLabel: string;
  fileName: string;
  fileSize: number;
  isActive: boolean;
  downloadCount: number;
  uploadedAt: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`;
}

export default function AdminResumesPage() {
  const [resumes, setResumes] = useState<ResumeVersion[]>([]);
  const [title, setTitle] = useState('Software Engineer CV');
  const [versionLabel, setVersionLabel] = useState('');
  const [activateOnUpload, setActivateOnUpload] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadResumes = useCallback(async () => {
    try {
      const data = await adminRequest<ResumeVersion[]>('/admin/resumes');
      setResumes(data);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load resumes',
      });
    }
  }, []);

  useEffect(() => {
    void loadResumes();
  }, [loadResumes]);

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Please select a PDF file to upload.' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title);
      if (versionLabel.trim()) formData.append('versionLabel', versionLabel.trim());
      formData.append('activate', String(activateOnUpload));

      await adminRequest('/admin/resumes/upload', {
        method: 'POST',
        body: formData,
      });

      setSelectedFile(null);
      setVersionLabel('');
      await loadResumes();
      setMessage({ type: 'success', text: 'CV uploaded successfully.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to upload CV',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleActivate = async (id: string) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/resumes/${id}/activate`, { method: 'POST' });
      await loadResumes();
      setMessage({ type: 'success', text: 'Active CV updated.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to activate CV',
      });
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/resumes/${id}`, { method: 'DELETE' });
      await loadResumes();
      setMessage({ type: 'success', text: 'CV version deleted.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete CV',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">CV &amp; File Management</h1>
        <p className="mt-1 text-sm text-muted">
          Upload PDF resume versions, choose which version is live, and track downloads.
        </p>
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
          <CardTitle>Upload New CV Version</CardTitle>
          <CardDescription>PDF files only, maximum 5 MB.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Title" htmlFor="cv-title" required>
                <Input
                  id="cv-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </FormField>
              <FormField label="Version Label (optional)" htmlFor="cv-version" hint="e.g. v2.1">
                <Input
                  id="cv-version"
                  placeholder="v1.0"
                  value={versionLabel}
                  onChange={(e) => setVersionLabel(e.target.value)}
                />
              </FormField>
            </div>

            <FormField label="PDF File" htmlFor="cv-file" required>
              <input
                id="cv-file"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="block text-sm text-muted file:mr-4 file:rounded-lg file:border file:border-border file:bg-surface-muted file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-foreground"
              />
            </FormField>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={activateOnUpload}
                onChange={(e) => setActivateOnUpload(e.target.checked)}
              />
              <span>Activate immediately after upload</span>
            </label>

            <Button type="submit" variant="primary" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload CV'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CV Versions</CardTitle>
          <CardDescription>
            Previous versions are retained until explicitly deleted.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {resumes.length === 0 ? (
            <p className="text-sm text-muted">No CV versions uploaded yet.</p>
          ) : (
            resumes.map((resume) => (
              <div
                key={resume.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{resume.title}</span>
                    <Badge variant="outline">{resume.versionLabel}</Badge>
                    {resume.isActive ? <Badge variant="accent">Active</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {resume.fileName} · {formatBytes(resume.fileSize)} · {resume.downloadCount}{' '}
                    downloads
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {resume.isActive ? (
                    <a
                      href={`${getClientApiBaseUrl()}/public/cv/file`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Preview
                    </a>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleActivate(resume.id)}
                    >
                      Activate
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(resume.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
