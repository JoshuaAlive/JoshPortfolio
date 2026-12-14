'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/form-field';
import type { PublicProjectCategory, PublicProjectTechnology } from '@/lib/api';

interface ProjectsFiltersProps {
  categories: PublicProjectCategory[];
  technologies: PublicProjectTechnology[];
  initialSearch: string;
  initialCategory: string;
  initialTechnology: string;
  initialSort: string;
}

export function ProjectsFilters({
  categories,
  technologies,
  initialSearch,
  initialCategory,
  initialTechnology,
  initialSort,
}: ProjectsFiltersProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [technology, setTechnology] = useState(initialTechnology);
  const [sort, setSort] = useState(initialSort);

  const navigateWithFilters = (next: {
    search?: string;
    category?: string;
    technology?: string;
    sort?: string;
  }) => {
    const params = new URLSearchParams();
    if (next.search?.trim()) params.set('search', next.search.trim());
    if (next.category) params.set('category', next.category);
    if (next.technology) params.set('technology', next.technology);
    if (next.sort && next.sort !== 'order') params.set('sort', next.sort);

    const query = params.toString();
    router.push(`/projects${query ? `?${query}` : ''}`);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    navigateWithFilters({ search, category, technology, sort });
  };

  const handleReset = () => {
    setSearch('');
    setCategory('');
    setTechnology('');
    setSort('order');
    router.push('/projects');
  };

  const hasFilters = Boolean(search || category || technology || (sort && sort !== 'order'));

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-12"
    >
      <div className="lg:col-span-4">
        <label htmlFor="project-search" className="sr-only">
          Search projects
        </label>
        <Input
          id="project-search"
          type="search"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="lg:col-span-2">
        <label htmlFor="project-category" className="sr-only">
          Category
        </label>
        <select
          id="project-category"
          value={category}
          onChange={(e) => {
            const val = e.target.value;
            setCategory(val);
            navigateWithFilters({ search, category: val, technology, sort });
          }}
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-2">
        <label htmlFor="project-tech" className="sr-only">
          Technology
        </label>
        <select
          id="project-tech"
          value={technology}
          onChange={(e) => {
            const val = e.target.value;
            setTechnology(val);
            navigateWithFilters({ search, category, technology: val, sort });
          }}
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="">All Technologies</option>
          {technologies.map((tech) => (
            <option key={tech.id} value={tech.slug}>
              {tech.name}
            </option>
          ))}
        </select>
      </div>

      <div className="lg:col-span-2">
        <label htmlFor="project-sort" className="sr-only">
          Sort order
        </label>
        <select
          id="project-sort"
          value={sort}
          onChange={(e) => {
            const val = e.target.value;
            setSort(val);
            navigateWithFilters({ search, category, technology, sort: val });
          }}
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="order">Featured &amp; Order</option>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>

      <div className="flex items-center gap-2 lg:col-span-2">
        <Button type="submit" variant="primary" size="md" className="flex-1">
          Filter
        </Button>
        {hasFilters ? (
          <Button type="button" variant="ghost" size="md" onClick={handleReset}>
            Reset
          </Button>
        ) : null}
      </div>
    </form>
  );
}
