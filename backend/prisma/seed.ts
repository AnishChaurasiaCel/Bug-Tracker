import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  const [alice, bob, carol] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'alice@example.com' },
      update: {},
      create: { email: 'alice@example.com', name: 'Alice', passwordHash },
    }),
    prisma.user.upsert({
      where: { email: 'bob@example.com' },
      update: {},
      create: { email: 'bob@example.com', name: 'Bob', passwordHash },
    }),
    prisma.user.upsert({
      where: { email: 'carol@example.com' },
      update: {},
      create: { email: 'carol@example.com', name: 'Carol', passwordHash },
    }),
  ]);

  const project = await prisma.project.upsert({
    where: { name: 'Sample Project' },
    update: {},
    create: {
      name: 'Sample Project',
      description: 'A sample project seeded for local development.',
      members: {
        create: [{ userId: alice.id }, { userId: bob.id }, { userId: carol.id }],
      },
    },
  });

  console.log({ users: [alice, bob, carol].map((u) => u.email), project: project.name });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
