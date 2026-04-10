import * as clientsService from "./clients.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess, sendCreated } from "../../utils/response.js";

export const getAll = asyncHandler(async (_req, res) => {
  const clients = await clientsService.findAll();
  sendSuccess(res, clients);
});

export const getOne = asyncHandler(async (req, res) => {
  const client = await clientsService.findByNumCompte(req.params.numCompte);
  sendSuccess(res, client);
});

export const create = asyncHandler(async (req, res) => {
  const { numCompte, nomclient, solde } = req.body;
  const client = await clientsService.create({ numCompte, nomclient, solde });
  sendCreated(res, client, "Client créé avec succès.");
});

export const update = asyncHandler(async (req, res) => {
  const { nomclient, solde } = req.body;
  const client = await clientsService.update(req.params.numCompte, {
    nomclient,
    solde,
  });
  sendSuccess(res, client, "Client modifié avec succès.");
});

export const remove = asyncHandler(async (req, res) => {
  await clientsService.remove(req.params.numCompte);
  sendSuccess(res, null, "Client supprimé avec succès.");
});
