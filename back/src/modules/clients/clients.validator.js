import { body, param } from "express-validator";

export const createClientValidator = [
  body("numCompte")
    .trim()
    .notEmpty()
    .withMessage("Le numéro de compte est requis.")
    .isLength({ max: 50 })
    .withMessage("50 caractères maximum."),
  body("nomclient")
    .trim()
    .notEmpty()
    .withMessage("Le nom du client est requis.")
    .isLength({ max: 100 })
    .withMessage("100 caractères maximum."),
  body("solde")
    .isFloat({ min: 0 })
    .withMessage("Le solde doit être un nombre positif ou nul."),
];

export const updateClientValidator = [
  param("numCompte").trim().notEmpty().withMessage("Numéro de compte requis."),
  body("nomclient")
    .trim()
    .notEmpty()
    .withMessage("Le nom du client est requis.")
    .isLength({ max: 100 }),
  body("solde")
    .isFloat({ min: 0 })
    .withMessage("Le solde doit être un nombre positif ou nul."),
];

export const numCompteParamValidator = [
  param("numCompte").trim().notEmpty().withMessage("Numéro de compte requis."),
];
