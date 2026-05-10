import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.dreamRecord.create({
    data: {
      title: "Sample dream",
      summary: "A placeholder dream created by the seed script.",
      status: "record_ready",
      emotionTags: ["curious"],
      sceneTags: ["hallway"],
      symbolTags: ["door"],
    },
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
