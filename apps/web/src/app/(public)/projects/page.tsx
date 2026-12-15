import type { Metadata } from 'next';
import { Suspense } from 'react';
import { GitHubReposSection } from '@/components/portfolio/github-repos-section';
import { ProjectCard } from '@/components/portfolio/project-card';
import { ProjectsFilters } from '@/components/portfolio/projects-filters';
import { LinkButton } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageSkeleton } from '@/components/ui/skeleton';
import { fetchPublicGitHubRepos, fetchPublicProjects } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Selected software engineering projects, case studies, and technical architectures.',
};

interface ProjectsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    technology?: string;
    sort?: string;
    page?: string;
  }>;
}

function buildPageHref(
  params: {
    search?: string;
    category?: string;
    technology?: string;
    sort?: string;
  },
  page: number,
): string {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category) qs.set('category', params.category);
  if (params.technology) qs.set('technology', params.technology);
  if (params.sort && params.sort !== 'order') qs.set('sort', params.sort);
  if (page > 1) qs.set('page', String(page));
  const query = qs.toString();
  return `/projects${query ? `?${query}` : ''}`;
}

async function ProjectsContent({ searchParams }: ProjectsPageProps) {
  const resolved = await searchParams;
  const page = Math.max(1, Number(resolved.page ?? '1') || 1);
  const sort = resolved.sort ?? 'order';

  const [data, githubRepos] = await Promise.all([
    fetchPublicProjects({
      search: resolved.search,
      category: resolved.category,
      technology: resolved.technology,
      sort,
      page,
      limit: 9,
    }),
    fetchPublicGitHubRepos(),
  ]);

  const items = data?.items ?? [];
  const meta = data?.meta ?? { page: 1, limit: 9, total: 0, totalPages: 1 };
  const filters = data?.filters ?? { categories: [], technologies: [] };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Projects</h1>
        <p className="mt-2 max-w-2xl text-base text-muted">
          Explore published applications, technical decisions, architecture notes, and live demos.
        </p>
      </div>

      <ProjectsFilters
        categories={filters.categories}
        technologies={filters.technologies}
        initialSearch={resolved.search ?? ''}
        initialCategory={resolved.category ?? ''}
        initialTechnology={resolved.technology ?? ''}
        initialSort={sort}
      />

      {items.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No matching projects found</CardTitle>
            <CardDescription>
              Try adjusting your search or filter criteria, or ensure the backend API is running.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {meta.totalPages > 1 ? (
            <nav
              aria-label="Projects pagination"
              className="flex items-center justify-between border-t border-border pt-6"
            >
              <p className="text-sm text-muted">
                Page {meta.page} of {meta.totalPages} ({meta.total} total)
              </p>
              <div className="flex items-center gap-2">
                {meta.page > 1 ? (
                  <LinkButton
                    href={buildPageHref(resolved, meta.page - 1)}
                    variant="outline"
                    size="sm"
                  >
                    Previous
                  </LinkButton>
                ) : null}
                {meta.page < meta.totalPages ? (
                  <LinkButton
                    href={buildPageHref(resolved, meta.page + 1)}
                    variant="outline"
                    size="sm"
                  >
                    Next
                  </LinkButton>
                ) : null}
              </div>
            </nav>
          ) : null}
        </>
      )}

      <GitHubReposSection repos={githubRepos ?? []} />
    </div>
  );
}

export default function ProjectsPage({ searchParams }: ProjectsPageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProjectsContent searchParams={searchParams} />
    </Suspense>
  );
}
