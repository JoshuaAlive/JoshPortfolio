import { PrismaClient, ProjectStatus } from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main(): Promise<void> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@joshportfolio.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMeInDev123!';

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Joshua Omotosho',
      passwordHash: hashPassword(adminPassword),
      isActive: true,
    },
  });

  const existingProfile = await prisma.profile.findFirst();
  const profile = existingProfile
    ? existingProfile
    : await prisma.profile.create({
        data: {
          fullName: 'Joshua Omotosho',
          headline: 'Full-Stack Software Engineer',
          shortBio:
            'Building reliable web applications, scalable APIs, and thoughtful developer tools.',
          bio: 'Full-stack developer focused on TypeScript, Next.js, NestJS, and PostgreSQL. Experienced in designing clean architectures, shipping production features, and collaborating across product and engineering.',
          location: 'Nigeria (Remote)',
          email: 'joshua@example.com',
          availabilityStatus: 'Open to software engineering roles',
          isPublic: true,
        },
      });

  const existingSocialCount = await prisma.socialLink.count({
    where: { profileId: profile.id },
  });

  if (existingSocialCount === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          profileId: profile.id,
          platform: 'github',
          label: 'GitHub',
          url: 'https://github.com/joshua-omotosho',
          icon: 'github',
          displayOrder: 1,
          isVisible: true,
        },
        {
          profileId: profile.id,
          platform: 'linkedin',
          label: 'LinkedIn',
          url: 'https://linkedin.com/in/joshua-omotosho',
          icon: 'linkedin',
          displayOrder: 2,
          isVisible: true,
        },
      ],
    });
  }

  const backendCategory = await prisma.skillCategory.upsert({
    where: { slug: 'backend' },
    update: {},
    create: {
      name: 'Backend & APIs',
      slug: 'backend',
      description: 'Server-side frameworks, APIs, and data modeling',
      displayOrder: 1,
      isVisible: true,
    },
  });

  const frontendCategory = await prisma.skillCategory.upsert({
    where: { slug: 'frontend' },
    update: {},
    create: {
      name: 'Frontend',
      slug: 'frontend',
      description: 'Modern web interfaces and responsive design systems',
      displayOrder: 2,
      isVisible: true,
    },
  });

  const databaseCategory = await prisma.skillCategory.upsert({
    where: { slug: 'databases-devops' },
    update: {},
    create: {
      name: 'Databases & Tooling',
      slug: 'databases-devops',
      description: 'Relational databases, ORMs, testing, and deployment',
      displayOrder: 3,
      isVisible: true,
    },
  });

  const skillsData = [
    {
      name: 'NestJS',
      slug: 'nestjs',
      icon: 'nestjs',
      proficiency: 90,
      isFeatured: true,
      displayOrder: 1,
      categoryId: backendCategory.id,
    },
    {
      name: 'Node.js',
      slug: 'nodejs',
      icon: 'nodejs',
      proficiency: 90,
      isFeatured: true,
      displayOrder: 2,
      categoryId: backendCategory.id,
    },
    {
      name: 'Next.js',
      slug: 'nextjs',
      icon: 'nextjs',
      proficiency: 90,
      isFeatured: true,
      displayOrder: 1,
      categoryId: frontendCategory.id,
    },
    {
      name: 'TypeScript',
      slug: 'typescript',
      icon: 'typescript',
      proficiency: 95,
      isFeatured: true,
      displayOrder: 2,
      categoryId: frontendCategory.id,
    },
    {
      name: 'PostgreSQL',
      slug: 'postgresql',
      icon: 'postgresql',
      proficiency: 85,
      isFeatured: true,
      displayOrder: 1,
      categoryId: databaseCategory.id,
    },
    {
      name: 'Prisma',
      slug: 'prisma',
      icon: 'prisma',
      proficiency: 85,
      isFeatured: false,
      displayOrder: 2,
      categoryId: databaseCategory.id,
    },
  ];

  for (const skill of skillsData) {
    await prisma.skill.upsert({
      where: { slug: skill.slug },
      update: {},
      create: skill,
    });
  }

  const webAppCategory = await prisma.projectCategory.upsert({
    where: { slug: 'full-stack-web' },
    update: {},
    create: {
      name: 'Full-Stack Web',
      slug: 'full-stack-web',
      description: 'End-to-end web applications',
      displayOrder: 1,
    },
  });

  const tsTech = await prisma.technology.upsert({
    where: { slug: 'typescript' },
    update: {},
    create: { name: 'TypeScript', slug: 'typescript', color: '#3178C6' },
  });

  const nextTech = await prisma.technology.upsert({
    where: { slug: 'nextjs' },
    update: {},
    create: { name: 'Next.js', slug: 'nextjs', color: '#000000' },
  });

  const nestTech = await prisma.technology.upsert({
    where: { slug: 'nestjs' },
    update: {},
    create: { name: 'NestJS', slug: 'nestjs', color: '#E0234E' },
  });

  const pgTech = await prisma.technology.upsert({
    where: { slug: 'postgresql' },
    update: {},
    create: { name: 'PostgreSQL', slug: 'postgresql', color: '#4169E1' },
  });

  await prisma.project.upsert({
    where: { slug: 'developer-portfolio-platform' },
    update: {},
    create: {
      title: 'Developer Portfolio & Resume Platform',
      slug: 'developer-portfolio-platform',
      summary:
        'Full-stack portfolio with an admin CMS, versioned CV downloads, analytics, and GitHub sync.',
      description:
        'A recruiter-focused developer portfolio and content management platform built with Next.js, NestJS, Prisma, and PostgreSQL.',
      problem:
        'Static portfolios require code edits for every project or resume update and lack recruiter engagement insights.',
      solution:
        'Built a monorepo platform with a fast public site, a protected admin dashboard, and structured PostgreSQL storage.',
      role: 'Full-Stack Engineer',
      features: [
        'Public project showcase with filtering and detail pages',
        'Protected admin dashboard for managing all content',
        'Versioned CV management and contact notifications',
      ],
      status: ProjectStatus.PUBLISHED,
      isFeatured: true,
      displayOrder: 1,
      publishedAt: new Date(),
      categoryId: webAppCategory.id,
      technologies: {
        create: [
          { technologyId: tsTech.id },
          { technologyId: nextTech.id },
          { technologyId: nestTech.id },
          { technologyId: pgTech.id },
        ],
      },
    },
  });

  await prisma.project.upsert({
    where: { slug: 'draft-internal-tool' },
    update: {},
    create: {
      title: 'Draft Internal Tool (Unpublished)',
      slug: 'draft-internal-tool',
      summary: 'Sample draft project used to verify public visibility filtering.',
      description: 'This draft project should remain hidden from public portfolio endpoints.',
      status: ProjectStatus.DRAFT,
      isFeatured: false,
      displayOrder: 2,
      categoryId: webAppCategory.id,
    },
  });

  const experienceCount = await prisma.experience.count();
  if (experienceCount === 0) {
    await prisma.experience.create({
      data: {
        company: 'AliveDev Studio',
        role: 'Full-Stack Developer',
        location: 'Remote',
        employmentType: 'Full-time',
        startDate: new Date('2024-01-15'),
        isCurrent: true,
        description: 'Designing and shipping full-stack TypeScript web applications.',
        responsibilities: [
          'Architected REST APIs with NestJS and PostgreSQL',
          'Built responsive Next.js interfaces with Tailwind CSS',
        ],
        achievements: ['Reduced API response latency and improved deployment reliability'],
        displayOrder: 1,
        isVisible: true,
      },
    });
  }

  const educationCount = await prisma.education.count();
  if (educationCount === 0) {
    await prisma.education.create({
      data: {
        institution: 'Federal University of Technology, Akure',
        qualification: 'B.Tech',
        fieldOfStudy: 'Software Engineering',
        startDate: new Date('2020-01-01'),
        endDate: new Date('2025-01-01'),
        isCurrent: false,
        displayOrder: 1,
        isVisible: true,
      },
    });
  }

  await prisma.setting.upsert({
    where: { key: 'ai_assistant_enabled' },
    update: {},
    create: {
      key: 'ai_assistant_enabled',
      value: { enabled: false },
      description: 'Controls whether the public AI portfolio assistant is enabled',
      isPublic: true,
    },
  });

  console.log('Development seed completed successfully.');
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
