import express, { type Express, type Request, type Response, type NextFunction } from "express";
import { registerFinanceRoutes } from "./modules/finance/infrastructure/http/finance.routes";
import { registerInboxRoutes } from "./modules/inbox/infrastructure/http/inbox.routes";
import { registerLifeOpsRoutes } from "./modules/life-ops/infrastructure/http/life-ops.routes";
import { createApplicationContainer } from "./modules/index/application-container";
import { registerOrchestrationRoutes } from "./modules/orchestration/infrastructure/http/orchestration.routes";
import { registerReminderRoutes } from "./modules/reminder/infrastructure/http/reminder.routes";
import { registerWorkRoutes } from "./modules/work/infrastructure/http/work.routes";
import { errorHandler } from "./shared/infrastructure/http/error-handler";
import { logger } from "./shared/infrastructure/logger";
import { createPrismaClient } from "./shared/infrastructure/persistence/prisma/client";

export interface AppRuntime {
  app: Express;
  close(): Promise<void>;
}

export const createApp = (): AppRuntime => {
  const prisma = createPrismaClient();
  const container = createApplicationContainer(prisma);
  const app = express();

  app.use(express.json());

  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on("finish", () => {
      logger.info(
        { method: req.method, url: req.originalUrl, status: res.statusCode, ms: Date.now() - start },
        "request",
      );
    });
    next();
  });

  app.get("/health", (_request, response) => {
    response.json({
      status: "ok",
      service: "personal-ai",
      timestamp: new Date().toISOString(),
    });
  });

  registerOrchestrationRoutes(app, {
    orchestrationApplicationService: container.orchestrationApplicationService,
  });
  registerInboxRoutes(app, { queryService: container.inboxQueryService });
  registerFinanceRoutes(app, { queryService: container.financeQueryService });
  registerWorkRoutes(app, { queryService: container.workQueryService });
  registerLifeOpsRoutes(app, { queryService: container.lifeOpsQueryService });
  registerReminderRoutes(app, { queryService: container.reminderQueryService });

  app.use(errorHandler);

  return {
    app,
    async close(): Promise<void> {
      await prisma.$disconnect();
    },
  };
};
