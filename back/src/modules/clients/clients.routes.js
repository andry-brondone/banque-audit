import { Router } from "express";
import * as clientsController from "./clients.controller.js";
import {
  createClientValidator,
  updateClientValidator,
  numCompteParamValidator,
} from "./clients.validator.js";
import { validate } from "../../middlewares/validate.js";
import { requireAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", clientsController.getAll);
router.get(
  "/:numCompte",
  numCompteParamValidator,
  validate,
  clientsController.getOne
);
router.post("/", createClientValidator, validate, clientsController.create);
router.put(
  "/:numCompte",
  updateClientValidator,
  validate,
  clientsController.update
);
router.delete(
  "/:numCompte",
  numCompteParamValidator,
  validate,
  clientsController.remove
);

export default router;
