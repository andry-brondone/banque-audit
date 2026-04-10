import { prisma } from "../../config/prisma.js";

export const getStats = async () => {
  const [totalInsert, totalUpdate, totalDelete] = await Promise.all([
    prisma.auditRetrait.count({ where: { typeAction: "INSERT" } }),
    prisma.auditRetrait.count({ where: { typeAction: "UPDATE" } }),
    prisma.auditRetrait.count({ where: { typeAction: "DELETE" } }),
  ]);

  return {
    total_insert: totalInsert,
    total_update: totalUpdate,
    total_delete: totalDelete,
  };
};
