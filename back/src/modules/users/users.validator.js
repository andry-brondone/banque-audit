import { body, param } from "express-validator";

const passwordRules = (required = true) => {
  const chain = body("password");
  return required
    ? chain
        .notEmpty()
        .withMessage("Le mot de passe est requis.")
        .isLength({ min: 6 })
        .withMessage("Minimum 6 caractères.")
    : chain
        .optional({ values: "falsy" })
        .isLength({ min: 6 })
        .withMessage("Minimum 6 caractères si renseigné.");
};

export const createUserValidator = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("L'identifiant est requis.")
    .isLength({ max: 50 })
    .withMessage("50 caractères maximum."),
  body("nomComplet")
    .trim()
    .notEmpty()
    .withMessage("Le nom complet est requis.")
    .isLength({ max: 100 })
    .withMessage("100 caractères maximum."),
  passwordRules(true),
  body("role")
    .isIn(["admin", "user"])
    .withMessage("Rôle invalide (admin | user)."),
];

export const updateUserValidator = [
  param("id").isInt({ min: 1 }).withMessage("ID invalide."),
  body("nomComplet")
    .trim()
    .notEmpty()
    .withMessage("Le nom complet est requis.")
    .isLength({ max: 100 })
    .withMessage("100 caractères maximum."),
  passwordRules(false),
  body("role").isIn(["admin", "user"]).withMessage("Rôle invalide."),
  body("actif").isBoolean().withMessage("Actif doit être un booléen."),
];

export const idParamValidator = [
  param("id").isInt({ min: 1 }).withMessage("ID invalide."),
];
