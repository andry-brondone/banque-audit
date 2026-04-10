/**
 * Structured API error with HTTP status code.
 * Throw this anywhere in the app — the global error handler catches it.
 */
export class ApiError extends Error {
  /** @param {number} statusCode @param {string} message @param {string[]} [errors] */
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors; // optional field-level validation errors
  }

  static badRequest(msg, errors) {
    return new ApiError(400, msg, errors);
  }
  static unauthorized(msg = "Non authentifié") {
    return new ApiError(401, msg);
  }
  static forbidden(msg = "Accès refusé") {
    return new ApiError(403, msg);
  }
  static notFound(msg = "Ressource introuvable") {
    return new ApiError(404, msg);
  }
  static conflict(msg) {
    return new ApiError(409, msg);
  }
  static internal(msg = "Erreur serveur interne") {
    return new ApiError(500, msg);
  }
}
