import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Experience & Education',
  description: 'Career timeline, education history, and professional certifications.',
};

export default function ExperiencePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Experience &amp; Education
      </h1>
      <p className="mt-3 max-w-2xl text-base text-muted">
        Work experience, academic background, and certifications will be connected in Iteration 08.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Work Experience</CardTitle>
            <CardDescription>Roles, responsibilities, and impact</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            Ready for dynamic timeline records.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Education &amp; Certifications</CardTitle>
            <CardDescription>Degrees and verified credentials</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            Ready for education and certification records.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
