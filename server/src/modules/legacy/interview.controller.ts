import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { LegacyInterviewService } from "./interview.service";

const userId = (req: Request) => req.user!.id;

export class LegacyInterviewController {
  static create = asyncHandler(async (req: Request, res: Response) => {
    const interview = await LegacyInterviewService.create(userId(req), req.body);
    res.status(201).json({ message: "Interview created", interview });
  });

  static list = asyncHandler(async (req: Request, res: Response) => {
    const interviews = await LegacyInterviewService.listByUser(userId(req));
    res.json(interviews);
  });

  static getOne = asyncHandler(async (req: Request, res: Response) => {
    const interview = await LegacyInterviewService.getById(
      userId(req),
      req.params.id as string
    );
    res.json(interview);
  });

  static submitAnswer = asyncHandler(async (req: Request, res: Response) => {
    const { questionIndex, answer } = req.body;
    const interview = await LegacyInterviewService.submitAnswer(
      userId(req),
      req.params.id as string,
      questionIndex,
      answer
    );
    res.json({ message: "Answer submitted", interview });
  });

  static remove = asyncHandler(async (req: Request, res: Response) => {
    await LegacyInterviewService.delete(userId(req), req.params.id as string);
    res.json({ message: "Interview deleted" });
  });
}
