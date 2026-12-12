import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const creator = await prisma.creator.upsert({
    where: { userId: "dev-local-user" },
    update: {},
    create: {
      userId: "dev-local-user",
      email: "creator@localhost",
      name: "Local Creator",
    },
  });

  await prisma.brand.upsert({
    where: { creatorId_name: { creatorId: creator.id, name: "Adidas" } },
    update: {},
    create: { creatorId: creator.id, name: "Adidas" },
  });

  console.log("seeded", creator.email);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
