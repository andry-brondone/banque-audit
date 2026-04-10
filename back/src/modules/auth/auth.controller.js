import * as authService from "./auth.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";
import { env } from "../../config/env.js";

/**
 * POST /auth/login
 * Validates credentials, signs JWT, sets httpOnly cookie.
 */
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const { token, user } = await authService.login(username, password);

  res.cookie(env.cookie.name, token, env.cookie.options);

  sendSuccess(res, user, "Connexion réussie.");
});

/**
 * POST /auth/logout
 * Clears the session cookie.
 */
export const logout = (_req, res) => {
  res.clearCookie(env.cookie.name, { path: "/" });
  sendSuccess(res, null, "Déconnexion réussie.");
};

/**
 * GET /auth/me
 * Returns fresh user data from DB (verifies account is still active).
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, user);
});
