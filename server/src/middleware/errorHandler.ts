import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import { logger } from "../config/logger";
import { env } from "../config/env";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  let error = { ...err };
  error.message = err.message;

  if (err.name === "CastError") {
    error = new AppError("Resource not found", 404);
  }

  if (err.code === 11000) {
    error = new AppError("Duplicate field value entered", 400);
  }

  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((val: any) => val.message)
      .join(", ");
    error = new AppError(message, 400);
  }

  if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid token. Please log in again.", 401);
  }
  if (err.name === "TokenExpiredError") {
    error = new AppError("Your token has expired. Please log in again.", 401);
  }

  if (err instanceof AppError) {
    error = err;
  }

  if (err.message?.includes("Only PDF")) {
    error = new AppError(err.message, 400);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || "Server Error";

  if (statusCode >= 500) {
    logger.error(err);
  } else if (statusCode === 404) {
    logger.debug(`404 ${req.method} ${req.originalUrl}`);
  } else {
    logger.warn(`${statusCode} ${req.method} ${req.originalUrl}: ${message}`);
  }

  res.status(statusCode).json({
    status: error.status || (statusCode >= 500 ? "error" : "fail"),
    message,
    ...(env.NODE_ENV === "development" && statusCode >= 500 && { stack: err.stack }),
  });
};
