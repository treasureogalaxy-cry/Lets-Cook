import "dotenv/config";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { DEFAULT_AVATAR_URL } from "@/lib/image-map";

async function main() {
  const email = "chef@letscook.app";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (!existing) {
    const passwordHash = await hash("letscook123", 12);

    await prisma.user.create({
      data: {
        email,
        name: "Julian Anderson",
        image: DEFAULT_AVATAR_URL,
        passwordHash,
        preferences: {
          create: {
            dietPreferences: JSON.stringify(["Vegan"]),
            nutritionGoal: "High-protein",
            preferredMoods: JSON.stringify(["Balanced", "Comfort"]),
            pantryStaples: JSON.stringify(["Cherry tomatoes", "Garlic", "Extra virgin olive oil"]),
            theme: "DARK",
            handsFreeMode: true,
            notificationsEnabled: false,
            offlineCacheEnabled: true,
          },
        },
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
