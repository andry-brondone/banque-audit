import { prisma } from "../../config/prisma.js";
import { ApiError } from "../../utils/ApiError.js";

/**
 * Helper audit (append-only)
 */
const logAuditRetrait = (
  tx,
  {
    numRetrait,
    typeAction,
    utilisateurId,
    numCompte,
    nomclient,
    montantAncien,
    montantNouv,
  },
) => {
  return tx.auditRetrait.create({
    data: {
      numRetrait,
      typeAction,
      utilisateurId,
      numCompte,
      nomclient,
      montantAncien,
      montantNouv,
    },
  });
};

/**
 * GET ALL retraits avec reconstitution correcte des soldes
 */
export const findAll = async () => {
  const [retraits, clients] = await Promise.all([
    prisma.retrait.findMany({
      include: { client: { select: { nomclient: true, solde: true } } },
      orderBy: [{ numCompte: "asc" }, { numRetrait: "asc" }],
    }),
    prisma.client.findMany({ select: { numCompte: true, solde: true } }),
  ]);

  const soldeMap = Object.fromEntries(
    clients.map((c) => [c.numCompte, Number(c.solde)]),
  );

  const grouped = {};
  for (const r of retraits) {
    (grouped[r.numCompte] ??= []).push(r);
  }

  const result = [];

  for (const retraitsList of Object.values(grouped)) {
    //  on part du présent vers le passé
    const sortedDesc = [...retraitsList].sort(
      (a, b) => b.numRetrait - a.numRetrait,
    );

    let futureSum = 0;
    const temp = [];

    for (const r of sortedDesc) {
      const currentSolde = soldeMap[r.numCompte];
      const montant = Number(r.montant);

      const soldeApres = currentSolde + futureSum;
      const soldeInitial = soldeApres + montant;

      futureSum += montant;

      temp.push({
        numRetrait: r.numRetrait,
        numCompte: r.numCompte,
        numCheque: r.numCheque,
        nomclient: r.client.nomclient,
        montant,
        soldeInitial,
        soldeApres,
      });
    }

    // remettre dans l’ordre normal
    result.push(...temp.reverse());
  }

  return result.sort(
    (a, b) =>
      a.numCompte.localeCompare(b.numCompte) || a.numRetrait - b.numRetrait,
  );
};

/**
 * CREATE retrait
 */
export const create = async (
  { numCompte, numCheque, montant },
  utilisateurId,
) => {
  const montantNum = parseFloat(montant);

  return prisma.$transaction(async (tx) => {
    const client = await tx.client.findUnique({ where: { numCompte } });

    if (!client) throw ApiError.notFound("Client introuvable.");

    const solde = Number(client.solde);

    if (montantNum > solde) {
      throw ApiError.badRequest("Solde insuffisant.");
    }

    // retrait direct
    await tx.client.update({
      where: { numCompte },
      data: { solde: solde - montantNum },
    });

    const retrait = await tx.retrait.create({
      data: { numCompte, numCheque, montant: montantNum },
    });

    // audit
    await logAuditRetrait(tx, {
      numRetrait: retrait.numRetrait,
      typeAction: "INSERT",
      utilisateurId,
      numCompte,
      nomclient: client.nomclient,
      montantAncien: null,
      montantNouv: montantNum,
    });

    return retrait;
  });
};

/**
 * UPDATE retrait (LOGIQUE BANCAIRE CORRECTE)
 */
export const update = async (numRetrait, { montant }, utilisateurId) => {
  const nouveauMontant = parseFloat(montant);

  return prisma.$transaction(async (tx) => {
    const retrait = await tx.retrait.findUnique({
      where: { numRetrait },
    });

    if (!retrait) throw ApiError.notFound("Retrait introuvable.");

    const client = await tx.client.findUnique({
      where: { numCompte: retrait.numCompte },
    });

    const ancienMontant = Number(retrait.montant);

    //  1. REMBOURSEMENT
    const soldeApresRemboursement = Number(client.solde) + ancienMontant;

    //  2. VERIFICATION
    if (nouveauMontant > soldeApresRemboursement) {
      throw ApiError.badRequest("Solde insuffisant.");
    }

    //  3. NOUVEAU RETRAIT
    const soldeFinal = soldeApresRemboursement - nouveauMontant;

    //  4. UPDATE SOLDE
    await tx.client.update({
      where: { numCompte: retrait.numCompte },
      data: { solde: soldeFinal },
    });

    //  5. UPDATE RETRAIT
    const updated = await tx.retrait.update({
      where: { numRetrait },
      data: { montant: nouveauMontant },
    });

    //  6. AUDIT
    await logAuditRetrait(tx, {
      numRetrait,
      typeAction: "UPDATE",
      utilisateurId,
      numCompte: retrait.numCompte,
      nomclient: client.nomclient,
      montantAncien: ancienMontant,
      montantNouv: nouveauMontant,
    });

    return updated;
  });
};

/**
 * DELETE retrait
 */
export const remove = async (numRetrait, utilisateurId) => {
  return prisma.$transaction(async (tx) => {
    const retrait = await tx.retrait.findUnique({
      where: { numRetrait },
    });

    if (!retrait) throw ApiError.notFound("Retrait introuvable.");

    const client = await tx.client.findUnique({
      where: { numCompte: retrait.numCompte },
    });

    //  remboursement
    await tx.client.update({
      where: { numCompte: retrait.numCompte },
      data: {
        solde: Number(client.solde) + Number(retrait.montant),
      },
    });

    await tx.retrait.delete({
      where: { numRetrait },
    });

    //  audit
    await logAuditRetrait(tx, {
      numRetrait,
      typeAction: "DELETE",
      utilisateurId,
      numCompte: retrait.numCompte,
      nomclient: client.nomclient,
      montantAncien: retrait.montant,
      montantNouv: null,
    });
  });
};
