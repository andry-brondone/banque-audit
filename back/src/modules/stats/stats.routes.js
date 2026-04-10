import { Router } from "express";
import { getStats } from "./stats.controller.js";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", getStats);

export default router;
