import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import { AuthUserPayload } from "../types/express";
import { UserRole, ROLE_HIERARCHY } from "../constants/roles";
import { User } from "../models/User";

interface JwtPayload {
  sub?: string;
  id?: string;
  email: string;
  role: UserRole;
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return next(new AppError("Authentication required", 401));
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const userId = decoded.sub ?? decoded.id;
    if (!userId) {
      return next(new AppError("Invalid or expired access token", 401));
    }

    const user = await User.findById(userId).select("_id email role isActive");
    if (!user || !user.isActive) {
      return next(new AppError("User no longer exists or is inactive", 401));
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    } as AuthUserPayload;

    next();
  } catch {
    next(new AppError("Invalid or expired access token", 401));
  }
};

export const authorize =
  (...allowedRoles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError("Insufficient permissions", 403));
    }
    next();
  };

export const authorizeMinRole =
  (minRole: UserRole) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }
    if (ROLE_HIERARCHY[req.user.role] < ROLE_HIERARCHY[minRole]) {
      return next(new AppError("Insufficient permissions", 403));
    }
    next();
  };
