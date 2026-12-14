import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageSkeleton } from '@/components/ui/skeleton';
import { fetchPublicCv } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Curriculum Vitae',
  description: 'Preview and download the latest resume of Joshua Omotosho.',
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

async function CvContent() {
  const data = await fetchPublicCv();
  const resume = data?.resume ?? null;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Curriculum Vitae</h1>
          <p className="mt-2 max-w-2xl text-base text-muted">
            Preview or download the latest PDF resume.
          </p>
        </div>

        {resume ? (
          <a
            href={`${apiUrl}/public/cv/download`}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-accent px-6 text-sm font-medium text-accent-foreground shadow-xs hover:opacity-90"
          >
            Download CV (PDF)
          </a>
        ) : null}
      </div>

      {!resume ? (
        <Card>
          <CardHeader>
            <CardTitle>No Active CV Available</CardTitle>
            <CardDescription>
              A resume has not been published yet. Please check back soon or reach out directly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LinkButton href="/contact" variant="outline" size="sm">
              Contact Joshua
            </LinkButton>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{resume.title}</CardTitle>
                  <Badge variant="accent">{resume.versionLabel}</Badge>
                </div>
                <CardDescription className="mt-1">
                  {resume.fileName} · {formatFileSize(resume.fileSize)}
                </CardDescription>
              </div>
              <a
                href={`${apiUrl}/public/cv/file`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-accent hover:underline"
              >
                Open in New Tab &rarr;
              </a>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <iframe
              title={`${resume.title} PDF Preview`}
              src={`${apiUrl}/public/cv/file`}
              className="h-[720px] w-full border-0 bg-surface-muted"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function CvPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CvContent />
    </Suspense>
  );
}
