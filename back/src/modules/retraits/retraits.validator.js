import { body, param } from "express-validator";

export const createRetraitValidator = [
  body("numCompte")
    .trim()
    .notEmpty()
    .withMessage("Le numéro de compte est requis."),
  body("numCheque")
    .trim()
    .notEmpty()
    .withMessage("Le numéro de chèque est requis.")
    .isLength({ max: 50 }),
  body("montant")
    .isFloat({ gt: 0 })
    .withMessage("Le montant doit être un nombre strictement positif."),
];

export const updateRetraitValidator = [
  param("id").isInt({ min: 1 }).withMessage("ID invalide."),
  body("montant")
    .isFloat({ gt: 0 })
    .withMessage("Le montant doit être un nombre strictement positif."),
];

export const idParamValidator = [
  param("id").isInt({ min: 1 }).withMessage("ID invalide."),
];
