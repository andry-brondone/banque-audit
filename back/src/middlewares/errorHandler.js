import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Global error-handling middleware (must have 4 params).
 * Catches ApiError instances and any unexpected errors.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // Known operational error
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors.length > 0 && { errors: err.errors }),
    });
  }

  // Prisma unique constraint violation
  if (err.code === "P2002") {
    const field = err.meta?.target?.join(", ") ?? "champ";
    return res.status(409).json({
      success: false,
      message: `Un enregistrement avec ce ${field} existe déjà.`,
    });
  }

  // Prisma record not found
  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Ressource introuvable.",
    });
  }

  // Unknown / programming error — never expose stack in production
  console.error("[UnhandledError]", err);

  return res.status(500).json({
    success: false,
    message: "Erreur serveur interne.",
    ...(env.isDev && { stack: err.stack }),
  });
};
