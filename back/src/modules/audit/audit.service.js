import { prisma } from "../../config/prisma.js";

export const findAll = () =>
  prisma.auditRetrait.findMany({
    orderBy: { id: "desc" },
    include: {
      utilisateur: {
        select: { username: true, nomComplet: true },
      },
    },
  });
