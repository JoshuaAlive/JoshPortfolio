import { SocialLinks } from '@/components/portfolio/social-links';
import { Badge } from '@/components/ui/badge';
import { LinkButton } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { PublicProfile } from '@/lib/api';

export function HeroSection({ profile }: { profile?: PublicProfile | null }) {
  const availability =
    profile?.availabilityStatus ?? 'Open to software engineering opportunities';
  const shortBio =
    profile?.shortBio ??
    "I'm Joshua Omotosho, a full-stack developer focused on TypeScript, Next.js, NestJS, and PostgreSQL. Explore my shipped projects, technical background, and resume.";

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Badge variant="accent">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            {availability}
          </Badge>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            Building reliable full-stack web applications and scalable APIs.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg">{shortBio}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="/projects" variant="primary" size="lg">
              View Projects
            </LinkButton>
            <LinkButton href="/cv" variant="outline" size="lg">
              Preview &amp; Download CV
            </LinkButton>
            <LinkButton href="/contact" variant="ghost" size="lg">
              Get in Touch &rarr;
            </LinkButton>
          </div>

          {profile?.socialLinks?.length ? (
            <div className="mt-6">
              <SocialLinks links={profile.socialLinks} />
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>{profile?.fullName ?? 'Recruiter Quick Overview'}</CardTitle>
              <CardDescription>
                {profile?.headline ?? 'Core engineering focus and platform highlights.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-border bg-surface-muted/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Primary Stack
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  TypeScript, Next.js, React, NestJS, Prisma, PostgreSQL
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface-muted/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Engineering Focus
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  Clean REST APIs, relational data modeling, responsive UI &amp; security
                </p>
              </div>
              {profile?.location ? (
                <div className="rounded-xl border border-border bg-surface-muted/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground">{profile.location}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
