'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input, Textarea } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface ProjectCategory {
  id: string;
  name: string;
  slug: string;
}

interface ProjectImage {
  id: string;
  url: string;
  altText: string | null;
  caption: string | null;
  isCover: boolean;
  displayOrder: number;
}

interface AdminProject {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  problem: string | null;
  solution: string | null;
  role: string | null;
  features: string[];
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isFeatured: boolean;
  displayOrder: number;
  githubUrl: string | null;
  liveUrl: string | null;
  categoryId: string | null;
  technologies: { id: string; name: string; slug: string }[];
  images: ProjectImage[];
}

export function ProjectEditor({ projectId }: { projectId?: string }) {
  const router = useRouter();
  const isNew = !projectId;

  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [role, setRole] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [technologiesText, setTechnologiesText] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>('DRAFT');
  const [isFeatured, setIsFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [images, setImages] = useState<ProjectImage[]>([]);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    adminRequest<ProjectCategory[]>('/admin/project-categories')
      .then(setCategories)
      .catch(() => {});

    if (projectId) {
      adminRequest<AdminProject>(`/admin/projects/${projectId}`)
        .then((proj) => {
          setTitle(proj.title);
          setSlug(proj.slug);
          setSummary(proj.summary);
          setDescription(proj.description);
          setProblem(proj.problem ?? '');
          setSolution(proj.solution ?? '');
          setRole(proj.role ?? '');
          setFeaturesText(proj.features.join('\n'));
          setTechnologiesText(proj.technologies.map((t) => t.name).join(', '));
          setCategoryId(proj.categoryId ?? '');
          setStatus(proj.status);
          setIsFeatured(proj.isFeatured);
          setDisplayOrder(proj.displayOrder);
          setGithubUrl(proj.githubUrl ?? '');
          setLiveUrl(proj.liveUrl ?? '');
          setImages(proj.images);
        })
        .catch((err) => {
          setMessage({
            type: 'error',
            text: err instanceof AdminApiError ? err.message : 'Failed to load project',
          });
        })
        .finally(() => setLoading(false));
    }
  }, [projectId]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      title,
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      summary,
      description,
      problem: problem || null,
      solution: solution || null,
      role: role || null,
      features: featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      technologyNames: technologiesText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      categoryId: categoryId || null,
      status,
      isFeatured,
      displayOrder: Number(displayOrder) || 0,
      githubUrl: githubUrl || null,
      liveUrl: liveUrl || null,
    };

    try {
      if (isNew) {
        const created = await adminRequest<AdminProject>('/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        router.replace(`/admin/projects/${created.id}`);
      } else {
        const updated = await adminRequest<AdminProject>(`/admin/projects/${projectId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setSlug(updated.slug);
        setStatus(updated.status);
        setMessage({ type: 'success', text: 'Project saved.' });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to save project',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusAction = async (action: 'publish' | 'archive' | 'draft') => {
    if (!projectId) return;
    setMessage(null);
    try {
      const updated = await adminRequest<AdminProject>(`/admin/projects/${projectId}/${action}`, {
        method: 'POST',
      });
      setStatus(updated.status);
      setMessage({ type: 'success', text: `Project status updated to ${updated.status}.` });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update status',
      });
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !projectId) return;

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const added = await adminRequest<ProjectImage>(`/admin/projects/${projectId}/images/upload`, {
        method: 'POST',
        body: formData,
      });
      setImages((prev) => [...prev, added]);
      setMessage({ type: 'success', text: 'Image uploaded.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to upload image',
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleMoveImage = async (index: number, direction: -1 | 1) => {
    if (!projectId) return;
    const target = index + direction;
    if (target < 0 || target >= images.length) return;

    const next = [...images];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setImages(next);

    try {
      const reordered = await adminRequest<ProjectImage[]>(
        `/admin/projects/${projectId}/images/reorder`,
        {
          method: 'PUT',
          body: JSON.stringify({ imageIds: next.map((img) => img.id) }),
        },
      );
      setImages(reordered);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to reorder images',
      });
    }
  };

  const handleSetCover = async (imageId: string) => {
    if (!projectId) return;
    try {
      const updated = await adminRequest<ProjectImage[]>(
        `/admin/projects/${projectId}/images/${imageId}/cover`,
        { method: 'POST' },
      );
      setImages(updated);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to set cover image',
      });
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!projectId) return;
    try {
      await adminRequest(`/admin/projects/${projectId}/images/${imageId}`, { method: 'DELETE' });
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete image',
      });
    }
  };

  if (loading) {
    return <p className="text-sm text-muted">Loading project...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/projects" className="text-sm text-muted hover:text-foreground">
            &larr; Back to Projects
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              {isNew ? 'New Project' : title || 'Edit Project'}
            </h1>
            {!isNew ? <Badge variant="accent">{status}</Badge> : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowPreview((p) => !p)}>
            {showPreview ? 'Edit Form' : 'Preview'}
          </Button>
          {!isNew && status !== 'PUBLISHED' ? (
            <Button variant="primary" size="sm" onClick={() => handleStatusAction('publish')}>
              Publish
            </Button>
          ) : null}
          {!isNew && status !== 'ARCHIVED' ? (
            <Button variant="secondary" size="sm" onClick={() => handleStatusAction('archive')}>
              Archive
            </Button>
          ) : null}
          {!isNew && status === 'PUBLISHED' ? (
            <Link
              href={`/projects/${slug}`}
              target="_blank"
              className="text-xs font-medium text-accent hover:underline"
            >
              Open Public Page &rarr;
            </Link>
          ) : null}
        </div>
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

      {showPreview ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{status}</Badge>
              {isFeatured ? <Badge variant="accent">Featured</Badge> : null}
              {role ? <Badge>{role}</Badge> : null}
            </div>
            <CardTitle className="mt-2 text-2xl">{title || 'Untitled Project'}</CardTitle>
            <CardDescription>{summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold">Overview</h3>
              <p className="mt-1 whitespace-pre-line text-muted">{description}</p>
            </div>
            {problem ? (
              <div>
                <h3 className="font-semibold">Problem</h3>
                <p className="mt-1 whitespace-pre-line text-muted">{problem}</p>
              </div>
            ) : null}
            {solution ? (
              <div>
                <h3 className="font-semibold">Solution</h3>
                <p className="mt-1 whitespace-pre-line text-muted">{solution}</p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>Fields marked * are required.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Title" htmlFor="proj-title" required>
                  <Input
                    id="proj-title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </FormField>
                <FormField label="Slug (optional)" htmlFor="proj-slug" hint="Auto-generated if empty">
                  <Input
                    id="proj-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  />
                </FormField>
              </div>

              <FormField label="Summary" htmlFor="proj-summary" required>
                <Textarea
                  id="proj-summary"
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
              </FormField>

              <FormField label="Full Description" htmlFor="proj-desc" required>
                <Textarea
                  id="proj-desc"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Problem" htmlFor="proj-problem">
                  <Textarea
                    id="proj-problem"
                    rows={3}
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                  />
                </FormField>
                <FormField label="Solution" htmlFor="proj-solution">
                  <Textarea
                    id="proj-solution"
                    rows={3}
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                  />
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label="Role" htmlFor="proj-role">
                  <Input
                    id="proj-role"
                    placeholder="Full-Stack Engineer"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </FormField>
                <FormField label="Category" htmlFor="proj-cat">
                  <select
                    id="proj-cat"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
                  >
                    <option value="">None</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Display Order" htmlFor="proj-order">
                  <Input
                    id="proj-order"
                    type="number"
                    min={0}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  />
                </FormField>
              </div>

              <FormField
                label="Technologies (comma-separated)"
                htmlFor="proj-techs"
                hint="e.g. TypeScript, Next.js, NestJS, PostgreSQL"
              >
                <Input
                  id="proj-techs"
                  value={technologiesText}
                  onChange={(e) => setTechnologiesText(e.target.value)}
                />
              </FormField>

              <FormField
                label="Key Features (one per line)"
                htmlFor="proj-features"
              >
                <Textarea
                  id="proj-features"
                  rows={3}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="GitHub URL" htmlFor="proj-github">
                  <Input
                    id="proj-github"
                    type="url"
                    placeholder="https://github.com/..."
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                  />
                </FormField>
                <FormField label="Live URL" htmlFor="proj-live">
                  <Input
                    id="proj-live"
                    type="url"
                    placeholder="https://..."
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                  />
                </FormField>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                <span>Feature on homepage</span>
              </label>

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : isNew ? 'Create Project' : 'Save Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!isNew ? (
        <Card>
          <CardHeader>
            <CardTitle>Project Screenshots</CardTitle>
            <CardDescription>
              Upload PNG, JPEG, WebP, or GIF images (max 5MB), reorder, or set the cover image.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={uploading}
              onChange={handleImageUpload}
              className="block text-sm text-muted file:mr-4 file:rounded-lg file:border file:border-border file:bg-surface-muted file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-foreground"
            />

            {images.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {images.map((image, idx) => (
                  <div
                    key={image.id}
                    className="overflow-hidden rounded-xl border border-border bg-surface-muted/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={image.altText ?? title}
                      className="aspect-video w-full object-cover"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                      <div className="flex items-center gap-1.5">
                        {image.isCover ? <Badge variant="accent">Cover</Badge> : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={idx === 0}
                          onClick={() => handleMoveImage(idx, -1)}
                        >
                          Up
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={idx === images.length - 1}
                          onClick={() => handleMoveImage(idx, 1)}
                        >
                          Down
                        </Button>
                        {!image.isCover ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleSetCover(image.id)}
                          >
                            Set Cover
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteImage(image.id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No screenshots uploaded yet.</p>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
