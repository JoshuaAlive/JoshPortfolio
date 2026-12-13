import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Curriculum Vitae',
  description: 'Preview and download the latest resume of Joshua Omotosho.',
};

export default function CvPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Curriculum Vitae</h1>
      <p className="mt-3 max-w-2xl text-base text-muted">
        Live CV preview and tracked PDF download will be connected in Iteration 09.
      </p>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Active Resume</CardTitle>
            <CardDescription>Recruiter-ready PDF preview and download</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            Ready for versioned resume storage and download tracking.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
