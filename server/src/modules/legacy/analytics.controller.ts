import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { LegacyAnalyticsService } from "./analytics.service";

export class LegacyAnalyticsController {
  static get = asyncHandler(async (req: Request, res: Response) => {
    const data = await LegacyAnalyticsService.getForUser(req.user!.id);
    res.json(data);
  });
}
