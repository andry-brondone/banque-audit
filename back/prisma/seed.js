import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcrypt";
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.ts";

const SALT_ROUNDS = 12;

// Le seed instancie son propre client (pas d'import circulaire depuis src/)
const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: process.env.DATABASE_NAME ?? "banque_audit",
  connectionLimit: 3,
});

const prisma = new PrismaClient({ adapter });

const users = [
  {
    username: "admin",
    nomComplet: "Administrateur Système",
    password: "Admin@2026",
    role: "admin",
  },
  {
    username: "JeanRak",
    nomComplet: "Jean Rakoto",
    password: "User@2026",
    role: "user",
  },
];

async function main() {
  console.log("Seeding database...");

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, SALT_ROUNDS);
    await prisma.utilisateur.upsert({
      where: { username: u.username },
      update: { password: hash, nomComplet: u.nomComplet },
      create: {
        username: u.username,
        nomComplet: u.nomComplet,
        password: hash,
        role: u.role,
      },
    });
    console.log(`  ✓ ${u.username} (${u.role})`);
  }

  console.log("Seed terminé.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
