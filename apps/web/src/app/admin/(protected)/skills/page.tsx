'use client';

import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField, Input } from '@/components/ui/form-field';
import { AdminApiError, adminRequest } from '@/lib/admin-api';

interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  isVisible: boolean;
  _count?: { skills: number };
}

interface SkillItem {
  id: string;
  name: string;
  slug: string;
  proficiency: number | null;
  isFeatured: boolean;
  displayOrder: number;
  isVisible: boolean;
  categoryId: string;
  category: { id: string; name: string; slug: string };
}

interface SkillsListResponse {
  items: SkillItem[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export default function AdminSkillsPage() {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [skillsData, setSkillsData] = useState<SkillsListResponse | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Category form
  const [catName, setCatName] = useState('');
  const [catOrder, setCatOrder] = useState(0);

  // Skill form
  const [skillName, setSkillName] = useState('');
  const [skillCategoryId, setSkillCategoryId] = useState('');
  const [skillProficiency, setSkillProficiency] = useState('85');
  const [skillFeatured, setSkillFeatured] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '12' });
      if (search.trim()) qs.set('search', search.trim());

      const [cats, skills] = await Promise.all([
        adminRequest<SkillCategory[]>('/admin/skill-categories'),
        adminRequest<SkillsListResponse>(`/admin/skills?${qs.toString()}`),
      ]);
      setCategories(cats);
      setSkillsData(skills);
      if (!skillCategoryId && cats.length > 0) {
        setSkillCategoryId(cats[0].id);
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to load skills',
      });
    }
  }, [page, search, skillCategoryId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleCreateCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    try {
      await adminRequest('/admin/skill-categories', {
        method: 'POST',
        body: JSON.stringify({
          name: catName,
          displayOrder: Number(catOrder) || 0,
          isVisible: true,
        }),
      });
      setCatName('');
      setCatOrder(0);
      await loadAll();
      setMessage({ type: 'success', text: 'Skill category created.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to create category',
      });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/skill-categories/${id}`, { method: 'DELETE' });
      await loadAll();
      setMessage({ type: 'success', text: 'Category deleted.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete category',
      });
    }
  };

  const handleCreateSkill = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    try {
      await adminRequest('/admin/skills', {
        method: 'POST',
        body: JSON.stringify({
          name: skillName,
          categoryId: skillCategoryId,
          proficiency: skillProficiency ? Number(skillProficiency) : null,
          isFeatured: skillFeatured,
          isVisible: true,
          displayOrder: 0,
        }),
      });
      setSkillName('');
      setSkillFeatured(false);
      await loadAll();
      setMessage({ type: 'success', text: 'Skill created.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to create skill',
      });
    }
  };

  const handleToggleFeatured = async (skill: SkillItem) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/skills/${skill.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isFeatured: !skill.isFeatured }),
      });
      await loadAll();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to update skill',
      });
    }
  };

  const handleDeleteSkill = async (id: string) => {
    setMessage(null);
    try {
      await adminRequest(`/admin/skills/${id}`, { method: 'DELETE' });
      await loadAll();
      setMessage({ type: 'success', text: 'Skill deleted.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof AdminApiError ? err.message : 'Failed to delete skill',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Skills &amp; Categories</h1>
        <p className="mt-1 text-sm text-muted">
          Create categories, add skills, toggle featured flags, and search your stack.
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skill Categories</CardTitle>
            <CardDescription>Group skills on the public About page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <div>
                    <span className="font-medium">{cat.name}</span>
                    <span className="ml-2 text-xs text-muted">
                      ({cat._count?.skills ?? 0} skills)
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteCategory(cat.id)}>
                    Delete
                  </Button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCreateCategory}
              className="grid gap-3 border-t border-border pt-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-7">
                <FormField label="New Category" htmlFor="cat-name" required>
                  <Input
                    id="cat-name"
                    required
                    placeholder="Cloud & DevOps"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                  />
                </FormField>
              </div>
              <div className="sm:col-span-3">
                <FormField label="Order" htmlFor="cat-order">
                  <Input
                    id="cat-order"
                    type="number"
                    min={0}
                    value={catOrder}
                    onChange={(e) => setCatOrder(Number(e.target.value))}
                  />
                </FormField>
              </div>
              <div className="flex items-end sm:col-span-2">
                <Button type="submit" variant="secondary" size="md" className="w-full">
                  Add
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Skill</CardTitle>
            <CardDescription>Assign a skill to a category.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSkill} className="space-y-4">
              <FormField label="Skill Name" htmlFor="skill-name" required>
                <Input
                  id="skill-name"
                  required
                  placeholder="Docker"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Category" htmlFor="skill-cat" required>
                  <select
                    id="skill-cat"
                    required
                    value={skillCategoryId}
                    onChange={(e) => setSkillCategoryId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField label="Proficiency (%)" htmlFor="skill-prof">
                  <Input
                    id="skill-prof"
                    type="number"
                    min={0}
                    max={100}
                    value={skillProficiency}
                    onChange={(e) => setSkillProficiency(e.target.value)}
                  />
                </FormField>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={skillFeatured}
                  onChange={(e) => setSkillFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                <span>Feature on homepage</span>
              </label>

              <Button type="submit" variant="primary" size="md">
                Add Skill
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle>All Skills</CardTitle>
              <CardDescription>
                {skillsData?.meta.total ?? 0} total skills
              </CardDescription>
            </div>
            <Input
              type="search"
              placeholder="Search skills..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="max-w-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {skillsData?.items.map((skill) => (
            <div
              key={skill.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{skill.name}</span>
                <Badge variant="outline">{skill.category.name}</Badge>
                {skill.isFeatured ? <Badge variant="accent">Featured</Badge> : null}
                {typeof skill.proficiency === 'number' ? (
                  <span className="text-xs text-muted">{skill.proficiency}%</span>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => handleToggleFeatured(skill)}>
                  {skill.isFeatured ? 'Unfeature' : 'Feature'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteSkill(skill.id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {skillsData && skillsData.meta.totalPages > 1 ? (
            <div className="flex items-center justify-between pt-3 text-sm text-muted">
              <span>
                Page {skillsData.meta.page} of {skillsData.meta.totalPages}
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
                  disabled={page >= skillsData.meta.totalPages}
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
