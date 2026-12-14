import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SkillsSection } from '@/components/portfolio/skills-section';
import { SocialLinks } from '@/components/portfolio/social-links';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageSkeleton } from '@/components/ui/skeleton';
import { fetchPublicProfile, fetchPublicSkills } from '@/lib/api';

export const metadata: Metadata = {
  title: 'About & Skills',
  description: 'Developer introduction, social links, and categorized technical skills.',
};

async function AboutContent() {
  const [profile, skillsData] = await Promise.all([
    fetchPublicProfile(),
    fetchPublicSkills(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <section aria-labelledby="about-heading" className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 id="about-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            {profile?.fullName ?? 'Joshua Omotosho'}
          </h1>
          {profile?.availabilityStatus ? (
            <Badge variant="accent">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              {profile.availabilityStatus}
            </Badge>
          ) : null}
        </div>

        <p className="text-lg font-medium text-muted">
          {profile?.headline ?? 'Full-Stack Software Engineer'}
          {profile?.location ? ` · ${profile.location}` : ''}
        </p>

        <Card>
          <CardHeader>
            <CardTitle>About Me</CardTitle>
            <CardDescription>
              {profile?.shortBio ??
                'Building reliable web applications, scalable APIs, and thoughtful developer tools.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="whitespace-pre-line text-sm leading-7 text-foreground/90 sm:text-base">
              {profile?.bio ??
                'Start the NestJS backend API with seeded data to load the full developer profile.'}
            </p>
            {profile?.socialLinks?.length ? (
              <div className="border-t border-border pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                  Connect
                </p>
                <SocialLinks links={profile.socialLinks} />
              </div>
            ) : null}
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="skills-heading" className="space-y-6">
        <div>
          <h2 id="skills-heading" className="text-2xl font-bold tracking-tight">
            Technical Skills
          </h2>
          <p className="mt-1 text-sm text-muted">
            Core technologies grouped by domain, with highlighted primary tools.
          </p>
        </div>

        <SkillsSection categories={skillsData?.categories ?? []} />
      </section>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AboutContent />
    </Suspense>
  );
}
