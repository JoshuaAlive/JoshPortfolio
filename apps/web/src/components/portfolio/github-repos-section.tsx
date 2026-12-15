import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { PublicGitHubRepo } from '@/lib/api';

export function GitHubReposSection({ repos }: { repos: PublicGitHubRepo[] }) {
  if (repos.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="github-repos-heading" className="space-y-6 border-t border-border pt-10">
      <div>
        <h2 id="github-repos-heading" className="text-2xl font-bold tracking-tight">
          Featured GitHub Repositories
        </h2>
        <p className="mt-1 text-sm text-muted">
          Selected open-source repositories synced directly from GitHub.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {repos.map((repo) => (
          <Card key={repo.id} className="flex flex-col">
            <CardHeader className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">{repo.name}</CardTitle>
                {repo.language ? <Badge variant="outline">{repo.language}</Badge> : null}
              </div>
              <CardDescription className="mt-1 line-clamp-3">
                {repo.description ?? 'No repository description provided.'}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              {repo.topics.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {repo.topics.slice(0, 4).map((topic) => (
                    <Badge key={topic} variant="default">
                      {topic}
                    </Badge>
                  ))}
                </div>
              ) : null}
              <p className="text-xs text-muted">
                ★ {repo.starsCount} stars · {repo.forksCount} forks
              </p>
            </CardContent>

            <CardFooter className="mt-auto justify-between gap-3">
              <a
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-accent hover:underline"
              >
                View on GitHub &rarr;
              </a>
              {repo.homepageUrl ? (
                <a
                  href={repo.homepageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-muted hover:text-foreground"
                >
                  Homepage
                </a>
              ) : null}
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
