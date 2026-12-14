import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { PublicProjectListItem } from '@/lib/api';

export function ProjectCard({ project }: { project: PublicProjectListItem }) {
  return (
    <Card className="flex flex-col overflow-hidden">
      {project.coverImage ? (
        <div className="aspect-video w-full overflow-hidden border-b border-border bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.coverImage.url}
            alt={project.coverImage.altText ?? project.title}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center border-b border-border bg-surface-muted/70 px-6 text-center">
          <span className="text-sm font-medium text-muted">
            {project.category?.name ?? 'Software Engineering Project'}
          </span>
        </div>
      )}

      <CardHeader className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {project.category ? <Badge variant="outline">{project.category.name}</Badge> : null}
          {project.isFeatured ? <Badge variant="accent">Featured</Badge> : null}
        </div>
        <CardTitle className="mt-2">
          <Link href={`/projects/${project.slug}`} className="hover:text-accent">
            {project.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-3">{project.summary}</CardDescription>
      </CardHeader>

      <CardContent>
        {project.technologies.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 5).map((tech) => (
              <Badge key={tech.id} variant="default">
                {tech.name}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="mt-auto justify-between gap-2">
        <LinkButton href={`/projects/${project.slug}`} variant="primary" size="sm">
          View Details
        </LinkButton>
        <div className="flex items-center gap-2">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-muted hover:text-foreground"
            >
              GitHub
            </a>
          ) : null}
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-accent hover:underline"
            >
              Live &rarr;
            </a>
          ) : null}
        </div>
      </CardFooter>
    </Card>
  );
}
