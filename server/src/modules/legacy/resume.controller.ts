import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { LegacyResumeService } from "./resume.service";

export class LegacyResumeController {
  static upload = asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ message: "No file uploaded" });
      return;
    }

    const { user, resumeUrl, analysis } = await LegacyResumeService.saveUpload(
      req.user!.id,
      req.file.filename,
      req.file.originalname,
      req.file.mimetype
    );

    res.json({
      message: analysis
        ? "Resume uploaded and analyzed with AI"
        : "Resume uploaded successfully",
      user,
      resumeUrl,
      analysis,
    });
  });

  static get = asyncHandler(async (req: Request, res: Response) => {
    const data = await LegacyResumeService.get(req.user!.id);
    res.json(data);
  });

  static analyze = asyncHandler(async (req: Request, res: Response) => {
    const analysis = await LegacyResumeService.analyze(req.user!.id);
    res.json({ message: "Resume analyzed", analysis });
  });

  static remove = asyncHandler(async (req: Request, res: Response) => {
    await LegacyResumeService.remove(req.user!.id);
    res.json({ message: "Resume deleted" });
  });
}
