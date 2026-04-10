import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * Verifies the JWT stored in the httpOnly cookie.
 * Attaches the decoded payload to req.user.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.cookie.name];

  if (!token) throw ApiError.unauthorized();

  try {
    req.user = jwt.verify(token, env.jwt.secret);
  } catch {
    throw ApiError.unauthorized("Session expirée. Veuillez vous reconnecter.");
  }

  next();
});

/**
 * Must be used AFTER requireAuth.
 * Restricts access to admin users only.
 */
export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== "admin") throw ApiError.forbidden();
  next();
};
