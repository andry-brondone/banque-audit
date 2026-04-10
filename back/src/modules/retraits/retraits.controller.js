import * as retraitsService from "./retraits.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess, sendCreated } from "../../utils/response.js";

export const getAll = asyncHandler(async (_req, res) => {
  const retraits = await retraitsService.findAll();
  sendSuccess(res, retraits);
});

export const create = asyncHandler(async (req, res) => {
  const { numCompte, numCheque, montant } = req.body;
  const retrait = await retraitsService.create(
    { numCompte, numCheque, montant },
    req.user.id
  );
  sendCreated(res, retrait, "Retrait effectué avec succès.");
});

export const update = asyncHandler(async (req, res) => {
  const retrait = await retraitsService.update(
    Number(req.params.id),
    { montant: req.body.montant },
    req.user.id
  );
  sendSuccess(res, retrait, "Retrait modifié avec succès.");
});

export const remove = asyncHandler(async (req, res) => {
  await retraitsService.remove(Number(req.params.id), req.user.id);
  sendSuccess(res, null, "Retrait supprimé avec succès.");
});
