import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

/**
 * Validates credentials and returns a signed JWT + safe user payload.
 * @param {string} username
 * @param {string} password
 * @returns {{ token: string, user: object }}
 */
export const login = async (username, password) => {
  const utilisateur = await prisma.utilisateur.findUnique({
    where: { username },
  });

  if (!utilisateur || !utilisateur.actif) {
    // Same message for both "not found" and "wrong password" — prevents user enumeration
    throw ApiError.unauthorized("Identifiant ou mot de passe incorrect.");
  }

  const isMatch = await bcrypt.compare(password, utilisateur.password);
  if (!isMatch) {
    throw ApiError.unauthorized("Identifiant ou mot de passe incorrect.");
  }

  const payload = {
    id: utilisateur.id,
    username: utilisateur.username,
    nomComplet: utilisateur.nomComplet,
    role: utilisateur.role,
  };

  const token = jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });

  return { token, user: payload };
};

/**
 * Fetches the current user's fresh data from DB.
 * @param {number} userId
 */
export const getMe = async (userId) => {
  const utilisateur = await prisma.utilisateur.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      nomComplet: true,
      role: true,
      actif: true,
    },
  });

  if (!utilisateur || !utilisateur.actif) {
    throw ApiError.unauthorized("Compte introuvable ou désactivé.");
  }

  return utilisateur;
};
