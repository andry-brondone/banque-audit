import * as usersService from "./users.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess, sendCreated } from "../../utils/response.js";

export const getAll = asyncHandler(async (_req, res) => {
  const users = await usersService.findAll();
  sendSuccess(res, users);
});

export const getOne = asyncHandler(async (req, res) => {
  const user = await usersService.findById(Number(req.params.id));
  sendSuccess(res, user);
});

export const create = asyncHandler(async (req, res) => {
  const { username, nomComplet, password, role } = req.body;
  const user = await usersService.create({
    username,
    nomComplet,
    password,
    role,
  });
  sendCreated(res, user, "Utilisateur créé avec succès.");
});

export const update = asyncHandler(async (req, res) => {
  const { nomComplet, role, actif, password } = req.body;
  const user = await usersService.update(
    Number(req.params.id),
    { nomComplet, role, actif, password },
    req.user.id
  );
  sendSuccess(res, user, "Utilisateur modifié avec succès.");
});

export const remove = asyncHandler(async (req, res) => {
  await usersService.remove(Number(req.params.id), req.user.id);
  sendSuccess(res, null, "Utilisateur supprimé avec succès.");
});
