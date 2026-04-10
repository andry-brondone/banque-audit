import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import { errorHandler } from "./middlewares/errorHandler.js";

import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import clientsRoutes from "./modules/clients/clients.routes.js";
import retraitsRoutes from "./modules/retraits/retraits.routes.js";
import auditRoutes from "./modules/audit/audit.routes.js";
import statsRoutes from "./modules/stats/stats.routes.js";

const app = express();

// ─── Global middlewares ───────────────────────────────────────────────────────
app.use(
  cors({
    origin: env.cors.origin,
    credentials: true, // required for cookies to be sent cross-origin
  }),
);
app.use(express.json());
app.use(cookieParser(env.cookie.secret));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (_req, res) =>
  res.json({ status: "ok", env: env.nodeEnv, ts: new Date().toISOString() }),
);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/clients", clientsRoutes);
app.use("/retraits", retraitsRoutes);
app.use("/audit", auditRoutes);
app.use("/stats", statsRoutes);

// ─── 404 catch-all ────────────────────────────────────────────────────────────
app.use((_req, res) =>
  res.status(404).json({ success: false, message: "Route introuvable." }),
);

// ─── Global error handler (must be last) ──────────────────────────────────────
app.use(errorHandler);

// ─── Bootstrap ────────────────────────────────────────────────────────────────
const start = async () => {
  await prisma.$connect();
  console.log("Prisma connected to database.");

  app.listen(env.port, () =>
    console.log(
      `Server running → http://localhost:${env.port} [${env.nodeEnv}]`,
    ),
  );
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
