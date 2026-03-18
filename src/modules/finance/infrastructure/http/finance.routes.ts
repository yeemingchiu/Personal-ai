import type { Express, Request, Response, NextFunction } from "express";
import type { FinanceQueryService } from "../../application/queries/finance-query.service";

export const registerFinanceRoutes = (
  app: Express,
  dependencies: {
    queryService: FinanceQueryService;
  },
): void => {
  app.get(
    "/api/finance/entries",
    async (request: Request, response: Response, next: NextFunction) => {
      try {
        const rawLimit = Number.parseInt(String(request.query.limit ?? "20"), 10);
        const limit = Number.isNaN(rawLimit) ? 20 : Math.min(Math.max(rawLimit, 1), 100);
        const rawOffset = Number.parseInt(String(request.query.offset ?? "0"), 10);
        const offset = Number.isNaN(rawOffset) ? 0 : Math.max(rawOffset, 0);

        const result = await dependencies.queryService.listLatest(limit, offset);
        response.json(result);
      } catch (error) {
        next(error);
      }
    },
  );
};
