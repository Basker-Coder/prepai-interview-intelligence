import { Request } from "express";
import { ActivityLog } from "../models/ActivityLog";

export const logActivity = async (
  req: Request,
  action: string,
  resource: string,
  resourceId?: string,
  metadata?: Record<string, unknown>
): Promise<void> => {
  await ActivityLog.create({
    userId: req.user?.id,
    action,
    resource,
    resourceId,
    metadata,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
};
