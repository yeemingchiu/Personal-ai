import type { Express, Request, Response, NextFunction } from "express";
import type { OrchestrationApplicationService } from "../../application/services/orchestration-application.service";

export const registerOrchestrationRoutes = (
  app: Express,
  dependencies: {
    orchestrationApplicationService: OrchestrationApplicationService;
  },
): void => {
  app.post("/api/messages", async (request: Request, response: Response, next: NextFunction) => {
    try {
      const result = await dependencies.orchestrationApplicationService.process(request.body);
      response.status(202).json(result);
    } catch (error) {
      next(error);
    }
  });
};
