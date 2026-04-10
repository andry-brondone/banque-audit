import bcrypt from "bcrypt";
import { prisma } from "../../config/prisma.js";
import { ApiError } from "../../utils/ApiError.js";

const SALT_ROUNDS = 12;

/** Safe select — never return password hash */
const SAFE_SELECT = {
  id: true,
  username: true,
  nomComplet: true,
  role: true,
  actif: true,
  createdAt: true,
};

export const findAll = () =>
  prisma.utilisateur.findMany({
    select: SAFE_SELECT,
    orderBy: { createdAt: "desc" },
  });

export const findById = async (id) => {
  const user = await prisma.utilisateur.findUnique({
    where: { id },
    select: SAFE_SELECT,
  });
  if (!user) throw ApiError.notFound("Utilisateur introuvable.");
  return user;
};

export const create = async ({ username, nomComplet, password, role }) => {
  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  // prisma throws P2002 on duplicate username → caught by global error handler
  return prisma.utilisateur.create({
    data: { username, nomComplet, password: hash, role },
    select: SAFE_SELECT,
  });
};

export const update = async (
  id,
  { nomComplet, role, actif, password },
  requesterId
) => {
  // Prevent admin from deactivating their own account
  if (id === requesterId && actif === false) {
    throw ApiError.badRequest(
      "Vous ne pouvez pas désactiver votre propre compte."
    );
  }

  const data = { nomComplet, role, actif };

  if (password) {
    data.password = await bcrypt.hash(password, SALT_ROUNDS);
  }

  const updated = await prisma.utilisateur.update({
    where: { id },
    data,
    select: SAFE_SELECT,
  });

  return updated;
};

export const remove = async (id, requesterId) => {
  if (id === requesterId) {
    throw ApiError.badRequest(
      "Vous ne pouvez pas supprimer votre propre compte."
    );
  }

  // prisma throws P2025 if not found → caught by global error handler
  await prisma.utilisateur.delete({ where: { id } });
};
