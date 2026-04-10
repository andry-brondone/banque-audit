import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../../generated/prisma/client.ts";

/**
 * Crée l'adapter MariaDB/MySQL à partir des variables d'environnement.
 * Ces vars sont distinctes de DATABASE_URL (utilisée uniquement par prisma.config.js).
 */
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: process.env.DATABASE_NAME ?? "banque_audit",
  connectionLimit: 5,
});

// Singleton : évite de créer plusieurs instances en dev (hot-reload)
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
