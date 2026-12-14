import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageSkeleton } from '@/components/ui/skeleton';
import { fetchPublicProjectBySlug } from '@/lib/api';

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchPublicProjectBySlug(slug);

  if (!project) {
    return { title: 'Project Not Found' };
  }

  return {
    title: project.title,
    description: project.summary,
  };
}

async function ProjectDetailContent({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await fetchPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <Link href="/projects" className="text-sm font-medium text-muted hover:text-foreground">
          &larr; Back to Projects
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {project.category ? <Badge variant="outline">{project.category.name}</Badge> : null}
          {project.isFeatured ? <Badge variant="accent">Featured</Badge> : null}
          {project.role ? <Badge variant="default">Role: {project.role}</Badge> : null}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{project.title}</h1>
        <p className="mt-3 text-lg text-muted">{project.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground hover:opacity-90"
            >
              View Live Project &rarr;
            </a>
          ) : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted"
            >
              Source on GitHub
            </a>
          ) : null}
        </div>
      </div>

      {project.images.length > 0 ? (
        <section aria-label="Project screenshots" className="grid gap-4 sm:grid-cols-2">
          {project.images.map((image) => (
            <figure
              key={image.id}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.altText ?? project.title}
                className="aspect-video w-full object-cover"
              />
              {image.caption ? (
                <figcaption className="px-4 py-2.5 text-xs text-muted">{image.caption}</figcaption>
              ) : null}
            </figure>
          ))}
        </section>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-line text-sm leading-7 text-foreground/90 sm:text-base">
            {project.description}
          </p>
        </CardContent>
      </Card>

      {project.problem || project.solution ? (
        <div className="grid gap-6 md:grid-cols-2">
          {project.problem ? (
            <Card>
              <CardHeader>
                <CardTitle>The Problem</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-7 text-muted">
                  {project.problem}
                </p>
              </CardContent>
            </Card>
          ) : null}
          {project.solution ? (
            <Card>
              <CardHeader>
                <CardTitle>The Solution</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm leading-7 text-muted">
                  {project.solution}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}

      {project.features.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Key Features</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-foreground/90 sm:text-base">
              {project.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      {project.technologies.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Technology Stack</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <Badge key={tech.id} variant="accent">
                {tech.name}
              </Badge>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </article>
  );
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
