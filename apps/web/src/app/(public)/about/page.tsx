import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'About & Skills',
  description: 'Background, engineering approach, social links, and technical skills.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About &amp; Skills</h1>
      <p className="mt-3 max-w-2xl text-base text-muted">
        Developer profile, social links, and categorized technical skills will be connected to the
        backend API in Iteration 05.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile Summary</CardTitle>
            <CardDescription>Introduction, availability, and links</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            Ready for dynamic profile data from PostgreSQL.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Technical Skills</CardTitle>
            <CardDescription>Grouped by Backend, Frontend, and Databases</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            Ready for skill categories and featured technologies.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
