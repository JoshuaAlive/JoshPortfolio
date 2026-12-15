import { LinkButton } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const MODULES = [
  {
    title: 'Profile & Social Links',
    description: 'Update your headline, bio, availability status, and social profile URLs.',
    href: '/admin/profile',
    cta: 'Manage Profile',
  },
  {
    title: 'Skills & Categories',
    description: 'Organize skill categories, featured technologies, and display ordering.',
    href: '/admin/skills',
    cta: 'Manage Skills',
  },
  {
    title: 'Projects Showcase',
    description: 'Create, edit, preview, publish, archive, and upload project screenshots.',
    href: '/admin/projects',
    cta: 'Manage Projects',
  },
  {
    title: 'Experience, Education & Certs',
    description: 'Manage career history, academic degrees, and professional certifications.',
    href: '/admin/background',
    cta: 'Manage Background',
  },
  {
    title: 'CV & Resumes',
    description: 'Upload PDF resume versions, activate the live CV, and track downloads.',
    href: '/admin/resumes',
    cta: 'Manage CV',
  },
  {
    title: 'Contact Inbox',
    description: 'Review incoming recruiter messages, mark read/unread, or archive.',
    href: '/admin/messages',
    cta: 'Open Inbox',
  },
  {
    title: 'Portfolio Analytics',
    description: 'View privacy-conscious page views, popular projects, and CV download stats.',
    href: '/admin/analytics',
    cta: 'View Analytics',
  },
  {
    title: 'GitHub Integration',
    description: 'Sync public GitHub repositories and select featured repos for your portfolio.',
    href: '/admin/github',
    cta: 'Manage GitHub',
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-muted">
          Manage your public portfolio content without editing code.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => (
          <Card key={mod.href} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle>{mod.title}</CardTitle>
              <CardDescription>{mod.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <LinkButton href={mod.href} variant="primary" size="sm">
                {mod.cta}
              </LinkButton>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
