import { createApp } from "./app";
import { loadEnv } from "./shared/infrastructure/load-env";
import { logger } from "./shared/infrastructure/logger";

loadEnv();

const defaultPort = 3001;
const parsedPort = Number.parseInt(process.env.PORT ?? String(defaultPort), 10);
const port = Number.isNaN(parsedPort) ? defaultPort : parsedPort;
const runtime = createApp();

const server = runtime.app.listen(port, () => {
  logger.info({ port }, "personal-ai started");
});

const shutdown = async (): Promise<void> => {
  logger.info("shutting down…");
  server.close(async () => {
    await runtime.close();
    process.exit(0);
  });
};

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});
