/**
 * Send a successful JSON response.
 * @param {import('express').Response} res
 * @param {*} data
 * @param {string} [message]
 * @param {number} [statusCode]
 */
export const sendSuccess = (
  res,
  data = null,
  message = "Succès",
  statusCode = 200
) => res.status(statusCode).json({ success: true, message, data });

/**
 * Send a 201 Created response.
 */
export const sendCreated = (res, data = null, message = "Créé avec succès") =>
  sendSuccess(res, data, message, 201);
