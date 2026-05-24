import { Router } from "express";
import { authenticate } from "../../middleware/auth";
import { LegacyInterviewController } from "./interview.controller";
import { LegacyAnalyticsController } from "./analytics.controller";
import { LegacyResumeController } from "./resume.controller";
import { resumeUpload } from "./upload.middleware";

const interviewRouter = Router();
interviewRouter.use(authenticate);
interviewRouter.post("/", LegacyInterviewController.create);
interviewRouter.get("/", LegacyInterviewController.list);
interviewRouter.get("/:id", LegacyInterviewController.getOne);
interviewRouter.post("/:id/answer", LegacyInterviewController.submitAnswer);
interviewRouter.delete("/:id", LegacyInterviewController.remove);

const analyticsRouter = Router();
analyticsRouter.get("/", authenticate, LegacyAnalyticsController.get);

const resumeRouter = Router();
resumeRouter.use(authenticate);
resumeRouter.post(
  "/",
  resumeUpload.single("resume"),
  LegacyResumeController.upload
);
resumeRouter.get("/", LegacyResumeController.get);
resumeRouter.post("/analyze", LegacyResumeController.analyze);
resumeRouter.delete("/", LegacyResumeController.remove);

export { interviewRouter, analyticsRouter, resumeRouter };
