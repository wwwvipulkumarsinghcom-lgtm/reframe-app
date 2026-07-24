import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const distortions = [
  {
    name: "All-or-nothing thinking",
    description:
      "Seeing things in absolute, black-and-white categories with no middle ground.",
    example: "If I don't get this promotion, my whole career is a failure.",
  },
  {
    name: "Overgeneralization",
    description:
      "Taking one negative event and seeing it as an endless pattern.",
    example: "She canceled our plans, so nobody ever wants to spend time with me.",
  },
  {
    name: "Mental filtering",
    description:
      "Dwelling on a single negative detail while ignoring everything positive.",
    example: "One critical comment on my presentation, so I only remember that.",
  },
  {
    name: "Discounting the positive",
    description:
      "Rejecting positive experiences by insisting they don't count.",
    example: "They only said good work because they felt sorry for me.",
  },
  {
    name: "Jumping to conclusions",
    description:
      "Making a negative interpretation without actual evidence (mind reading or fortune telling).",
    example: "He hasn't replied in an hour, he must be angry with me.",
  },
  {
    name: "Magnification / minimization",
    description:
      "Blowing negative things out of proportion or shrinking positive things.",
    example: "I made one typo in the report, this is a disaster.",
  },
  {
    name: "Emotional reasoning",
    description:
      "Assuming that because you feel a certain way, it must be true.",
    example: "I feel like a failure, so I must actually be one.",
  },
  {
    name: "\"Should\" statements",
    description:
      "Criticizing yourself or others with rigid should, must, or ought-to rules.",
    example: "I should be further along in my career by now.",
  },
  {
    name: "Labeling",
    description:
      "Attaching a global negative label to yourself or others instead of describing the behavior.",
    example: "I forgot the meeting, I'm such an idiot.",
  },
  {
    name: "Personalization",
    description:
      "Blaming yourself for events that weren't entirely, or at all, within your control.",
    example: "My team missed the deadline, it's entirely my fault as the lead.",
  },
];

async function main() {
  console.log("Seeding cognitive distortions...");
  for (const d of distortions) {
    await prisma.distortion.upsert({
      where: { name: d.name },
      update: {},
      create: d,
    });
  }
  console.log(`Seeded ${distortions.length} distortions.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
