import { Router } from "express";
import * as authController from "./auth.controller.js";
import { loginValidator } from "./auth.validator.js";
import { validate } from "../../middlewares/validate.js";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", loginValidator, validate, authController.login);
router.post("/logout", requireAuth, authController.logout);
router.get("/me", requireAuth, authController.getMe);

export default router;
