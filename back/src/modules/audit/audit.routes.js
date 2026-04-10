import { Router } from "express";
import * as auditController from "./audit.controller.js";
import {
  requireAuth,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/", auditController.getAll);

export default router;
