import express from "express";
import cors from "cors";
import path from "path";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { config } from "./core/config.js";
import { logger } from "./core/logger.js";
import { schema } from "./graphql/schema.js";
import { buildContext } from "./graphql/context.js";
import { authMiddleware } from "./middleware/auth.js";
import { startCronJobs } from "./core/cron.js";

async function main() {
  const app = express();

  // ── Middleware ───────────────────────────────────────────────────
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json());
  app.use(authMiddleware);

  // ── Static file serving for Excel exports ───────────────────────
  app.use("/exports", express.static(path.resolve("exports")));

  // ── Apollo Server ───────────────────────────────────────────────
  const server = new ApolloServer({ schema });
  await server.start();

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: async ({ req }) => buildContext({ req }),
    }),
  );

  // ── Health check ────────────────────────────────────────────────
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // ── Start ───────────────────────────────────────────────────────
  startCronJobs();

  app.listen(config.port, () => {
    logger.info(`🚀 Server ready at http://localhost:${config.port}/graphql`);
    logger.info(`📊 Health check at http://localhost:${config.port}/health`);
  });
}

main().catch((err) => {
  logger.error("Failed to start server", { error: err });
  process.exit(1);
});
