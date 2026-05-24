import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AppError } from "../utils/AppError";

type RequestTarget = "body" | "query" | "params";

declare global {
  namespace Express {
    interface Request {
      validated?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}

/** Express 5 compatible — do not assign to req.query / req.params directly */
export const validate =
  (schema: ZodSchema, target: RequestTarget = "body") =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      return next(new AppError(message, 400));
    }

    if (!req.validated) req.validated = {};
    req.validated[target] = result.data;

    if (target === "body" && req.body && typeof req.body === "object") {
      Object.assign(req.body as object, result.data as object);
    } else if (target === "body") {
      req.body = result.data;
    }

    next();
  };
