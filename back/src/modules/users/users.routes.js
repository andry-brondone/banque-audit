import { Router } from "express";
import * as usersController from "./users.controller.js";
import {
  createUserValidator,
  updateUserValidator,
  idParamValidator,
} from "./users.validator.js";
import { validate } from "../../middlewares/validate.js";
import {
  requireAuth,
  requireAdmin,
} from "../../middlewares/auth.middleware.js";

const router = Router();

// All user-management endpoints require admin role
router.use(requireAuth, requireAdmin);

router.get("/", usersController.getAll);
router.get("/:id", idParamValidator, validate, usersController.getOne);
router.post("/", createUserValidator, validate, usersController.create);
router.put("/:id", updateUserValidator, validate, usersController.update);
router.delete("/:id", idParamValidator, validate, usersController.remove);

export default router;
