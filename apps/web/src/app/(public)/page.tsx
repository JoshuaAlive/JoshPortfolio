import type { Metadata } from 'next';
import { HeroSection } from '@/components/home/hero-section';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchPublicProfile, fetchPublicSkills } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Home',
  description:
    'Joshua Omotosho — Full-stack software engineer portfolio. Explore featured projects, technical skills, career experience, and CV.',
};

const HIGHLIGHTS = [
  {
    title: 'About & Skills',
    description: 'Technical stack, engineering background, and social profiles.',
    href: '/about',
    cta: 'Explore About',
  },
  {
    title: 'Projects Showcase',
    description: 'Detailed case studies, architecture decisions, and live links.',
    href: '/projects',
    cta: 'Browse Projects',
  },
  {
    title: 'Experience & CV',
    description: 'Career timeline, education, certifications, and downloadable resume.',
    href: '/experience',
    cta: 'View Experience',
  },
];

export default async function HomePage() {
  const [profile, skillsData] = await Promise.all([
    fetchPublicProfile(),
    fetchPublicSkills(),
  ]);

  const featuredSkills = skillsData?.featuredSkills ?? [];

  return (
    <>
      <HeroSection profile={profile} />

      {featuredSkills.length > 0 ? (
        <section
          aria-labelledby="featured-skills-heading"
          className="border-t border-border bg-surface py-10"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div>
              <h2
                id="featured-skills-heading"
                className="text-sm font-semibold uppercase tracking-wider text-muted"
              >
                Core Technologies
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {featuredSkills.map((skill) => (
                  <Badge key={skill.id} variant="accent">
                    {skill.name}
                  </Badge>
                ))}
              </div>
            </div>
            <LinkButton href="/about" variant="ghost" size="sm">
              All Skills &rarr;
            </LinkButton>
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="explore-heading"
        className="border-t border-border bg-surface-muted/40 py-14 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 id="explore-heading" className="text-2xl font-bold tracking-tight text-foreground">
              Explore the Portfolio
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Navigate directly to the sections most relevant for engineering and hiring reviews.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {HIGHLIGHTS.map((item) => (
              <Card key={item.href} className="flex flex-col justify-between">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <LinkButton href={item.href} variant="outline" size="sm">
                    {item.cta}
                  </LinkButton>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
