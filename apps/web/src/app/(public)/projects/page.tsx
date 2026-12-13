import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Selected software engineering projects, case studies, and technical architectures.',
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Projects</h1>
      <p className="mt-3 max-w-2xl text-base text-muted">
        Searchable, filterable project showcase and detailed case studies will be connected in
        Iteration 06.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Project Showcase</CardTitle>
            <CardDescription>Published projects with tech stack &amp; links</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            Ready for project listing and slug detail pages.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
