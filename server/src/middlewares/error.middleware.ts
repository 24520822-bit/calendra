import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { AppError } from "../utils/app-error";
import { errorResponse } from "../utils/api-response";

export const errorMiddleware: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json(errorResponse(error.code, error.message));

    return;
  }

  if (error instanceof ZodError) {
    res
      .status(400)
      .json(errorResponse("VALIDATION_ERROR", "Invalid request data"));

    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    res
      .status(400)
      .json(
        errorResponse("INVALID_JSON", "Request body contains invalid JSON"),
      );

    return;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 413
  ) {
    res
      .status(413)
      .json(errorResponse("PAYLOAD_TOO_LARGE", "Request body is too large"));

    return;
  }

  console.error("Unhandled server error");

  res
    .status(500)
    .json(
      errorResponse("INTERNAL_SERVER_ERROR", "An unexpected error occurred"),
    );
};
