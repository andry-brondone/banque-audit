/**
 * Wraps an async Express handler so that rejected promises
 * are forwarded to next(err) automatically — no try/catch boilerplate.
 *
 * @param {Function} fn
 * @returns {Function}
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
