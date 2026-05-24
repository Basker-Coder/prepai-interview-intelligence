import { Request, Response, NextFunction } from "express";
import expressMongoSanitize from "express-mongo-sanitize";

const sanitizePayload = (
  expressMongoSanitize as unknown as { sanitize: (target: object) => object }
).sanitize;

/** Express 5: req.query is read-only — sanitize body only */
export const sanitizeBody = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizePayload(req.body as object) as typeof req.body;
  }
  next();
};
