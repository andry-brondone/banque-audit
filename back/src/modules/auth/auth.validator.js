import { body } from "express-validator";

export const loginValidator = [
  body("username").trim().notEmpty().withMessage("L'identifiant est requis."),
  body("password").notEmpty().withMessage("Le mot de passe est requis."),
];
