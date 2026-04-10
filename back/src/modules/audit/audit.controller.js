import * as auditService from "./audit.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";

export const getAll = asyncHandler(async (_req, res) => {
  const entries = await auditService.findAll();
  sendSuccess(res, entries);
});
