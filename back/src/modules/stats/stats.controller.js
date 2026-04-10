import * as statsService from "./stats.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/response.js";

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await statsService.getStats();
  sendSuccess(res, stats);
});
