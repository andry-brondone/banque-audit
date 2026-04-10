import { validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";

/**
 * Must be placed after express-validator check() chains.
 * Collects errors and throws a 400 ApiError if any exist.
 */
export const validate = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({
    field: e.path,
    message: e.msg,
  }));

  throw ApiError.badRequest("Données invalides.", errors);
};
