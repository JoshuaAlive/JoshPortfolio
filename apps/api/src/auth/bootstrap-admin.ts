import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../common/crypto.util';

async function bootstrapAdmin(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Joshua Omotosho';

  if (!email || !password || password.length < 12) {
    console.error(
      'Usage: set ADMIN_EMAIL and ADMIN_PASSWORD (min 12 chars) in environment before running.',
    );
    process.exit(1);
  }

  const prisma = new PrismaClient();
  try {
    const admin = await prisma.admin.upsert({
      where: { email },
      update: {
        name,
        passwordHash: hashPassword(password),
        isActive: true,
      },
      create: {
        email,
        name,
        passwordHash: hashPassword(password),
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
      },
    });

    console.log(`Admin bootstrapped: ${admin.email} (${admin.id})`);
  } finally {
    await prisma.$disconnect();
  }
}

void bootstrapAdmin();
