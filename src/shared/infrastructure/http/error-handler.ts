import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { logger } from "../logger";

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ZodError) {
    logger.warn({ validationErrors: error.flatten() }, "validation error");
    response.status(400).json({
      error: "validation_error",
      details: error.flatten(),
    });
    return;
  }

  logger.error({ err: error }, "unhandled error");

  const message = error instanceof Error ? error.message : "Unexpected server error";

  response.status(500).json({
    error: "internal_error",
    message,
  });
};
