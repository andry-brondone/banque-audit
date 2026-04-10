import { prisma } from "../../config/prisma.js";
import { ApiError } from "../../utils/ApiError.js";

export const findAll = () =>
  prisma.client.findMany({ orderBy: { nomclient: "asc" } });

export const findByNumCompte = async (numCompte) => {
  const client = await prisma.client.findUnique({ where: { numCompte } });
  if (!client) throw ApiError.notFound("Client introuvable.");
  return client;
};

export const create = ({ numCompte, nomclient, solde }) =>
  prisma.client.create({
    data: { numCompte, nomclient, solde: parseFloat(solde) },
  });

export const update = (numCompte, { nomclient, solde }) =>
  prisma.client.update({
    where: { numCompte },
    data: { nomclient, solde: parseFloat(solde) },
  });

export const remove = async (numCompte) => {
  // Business rule: cannot delete a client that still has retraits
  const count = await prisma.retrait.count({ where: { numCompte } });
  if (count > 0) {
    throw ApiError.conflict(
      `Impossible de supprimer : ce client possède ${count} retrait(s). Supprimez d'abord les retraits.`
    );
  }

  await prisma.client.delete({ where: { numCompte } });
};
