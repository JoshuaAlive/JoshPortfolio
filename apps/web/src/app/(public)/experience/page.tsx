import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageSkeleton } from '@/components/ui/skeleton';
import { fetchPublicBackground } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Experience & Education',
  description: 'Career timeline, education history, and professional certifications.',
};

function formatMonthYear(dateValue: string): string {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatDateRange(startDate: string, endDate: string | null, isCurrent: boolean): string {
  const start = formatMonthYear(startDate);
  if (isCurrent) {
    return `${start} – Present`;
  }
  if (!endDate) {
    return start;
  }
  return `${start} – ${formatMonthYear(endDate)}`;
}

async function BackgroundContent() {
  const data = await fetchPublicBackground();
  const experiences = data?.experiences ?? [];
  const educations = data?.educations ?? [];
  const certifications = data?.certifications ?? [];
  const recommendations = data?.recommendations ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Experience &amp; Education
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted">
          Professional roles, academic background, and verified technical credentials.
        </p>
      </div>

      {/* Work Experience */}
      <section aria-labelledby="experience-heading" className="space-y-5">
        <h2 id="experience-heading" className="text-2xl font-bold tracking-tight">
          Work Experience
        </h2>

        {experiences.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No experience entries published yet</CardTitle>
              <CardDescription>
                Experience records added from the admin dashboard will appear here.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="space-y-4">
            {experiences.map((exp) => (
              <Card key={exp.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle>{exp.role}</CardTitle>
                      <CardDescription className="mt-1">
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ''}
                        {exp.employmentType ? ` · ${exp.employmentType}` : ''}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {exp.isCurrent ? <Badge variant="accent">Current Role</Badge> : null}
                      <Badge variant="outline">
                        {formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  {exp.description ? (
                    <p className="leading-6 text-foreground/90">{exp.description}</p>
                  ) : null}

                  {exp.responsibilities.length > 0 ? (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Responsibilities
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-foreground/90">
                        {exp.responsibilities.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {exp.achievements.length > 0 ? (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Key Achievements
                      </h3>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-foreground/90">
                        {exp.achievements.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Education */}
      <section aria-labelledby="education-heading" className="space-y-5">
        <h2 id="education-heading" className="text-2xl font-bold tracking-tight">
          Education
        </h2>

        {educations.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No education entries published yet</CardTitle>
              <CardDescription>
                Education records added from the admin dashboard will appear here.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {educations.map((edu) => (
              <Card key={edu.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle>
                        {edu.qualification}
                        {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {edu.institution}
                        {edu.location ? ` · ${edu.location}` : ''}
                      </CardDescription>
                    </div>
                    <Badge variant="outline">
                      {formatDateRange(edu.startDate, edu.endDate, edu.isCurrent)}
                    </Badge>
                  </div>
                </CardHeader>
                {edu.grade || edu.description ? (
                  <CardContent className="space-y-2 text-sm text-muted">
                    {edu.grade ? <p>Grade: {edu.grade}</p> : null}
                    {edu.description ? <p>{edu.description}</p> : null}
                  </CardContent>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Certifications */}
      <section aria-labelledby="certifications-heading" className="space-y-5">
        <h2 id="certifications-heading" className="text-2xl font-bold tracking-tight">
          Certifications
        </h2>

        {certifications.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No certifications published yet</CardTitle>
              <CardDescription>
                Certifications added from the admin dashboard will appear here.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert) => (
              <Card key={cert.id} className="flex flex-col justify-between">
                <CardHeader>
                  <CardTitle className="text-base">{cert.name}</CardTitle>
                  <CardDescription>
                    {cert.issuer} · Issued {formatMonthYear(cert.issueDate)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted">
                  {cert.credentialId ? <p>Credential ID: {cert.credentialId}</p> : null}
                  <div className="flex flex-wrap items-center gap-4">
                    {cert.credentialUrl ? (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-medium text-accent hover:underline"
                      >
                        Verify Credential &rarr;
                      </a>
                    ) : null}
                    {cert.fileUrl ? (
                      <a
                        href={cert.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-medium text-accent hover:underline"
                      >
                        {cert.credentialUrl ? 'View Certificate →' : 'Verify Credential →'}
                      </a>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Recommendations */}
      {recommendations.length > 0 ? (
        <section aria-labelledby="recommendations-heading" className="space-y-5">
          <h2 id="recommendations-heading" className="text-2xl font-bold tracking-tight">
            Recommendations
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {recommendations.map((rec) => (
              <Card key={rec.id} className="flex flex-col justify-between">
                <CardHeader>
                  <CardTitle className="text-base">{rec.authorName}</CardTitle>
                  <CardDescription>
                    {[rec.authorRole, rec.company].filter(Boolean).join(' · ') ||
                      rec.relationship ||
                      'Colleague / Manager'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <blockquote className="whitespace-pre-line leading-6 text-foreground/90">
                    &ldquo;{rec.content}&rdquo;
                  </blockquote>
                  {rec.relationship && (rec.authorRole || rec.company) ? (
                    <p className="text-xs text-muted">{rec.relationship}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    {rec.authorUrl ? (
                      <a
                        href={rec.authorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-accent hover:underline"
                      >
                        View Profile &rarr;
                      </a>
                    ) : null}
                    {rec.fileUrl ? (
                      <a
                        href={rec.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-accent hover:underline"
                      >
                        View Letter &rarr;
                      </a>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function ExperiencePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BackgroundContent />
    </Suspense>
  );
}
