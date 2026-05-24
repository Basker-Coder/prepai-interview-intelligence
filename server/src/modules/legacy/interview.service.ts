import { PrepInterview } from "../../models/PrepInterview";
import { User } from "../../models/User";
import { AppError } from "../../utils/AppError";
import { pickQuestionsForRole } from "../../constants/questionBank";
import { GeminiService } from "../../services/ai/gemini.service";
import { isGeminiConfigured } from "../../services/ai/gemini.client";
import { logger } from "../../config/logger";

export class LegacyInterviewService {
  static async create(
    userId: string,
    data: { jobRole: string; difficulty?: string; questionCount?: number }
  ) {
    if (!data.jobRole) throw new AppError("Job role is required", 400);

    const count = data.questionCount ?? 5;
    const difficulty = data.difficulty || "Medium";
    let questionTexts: string[] = [];
    let aiGenerated = false;

    const user = await User.findById(userId).select("resumeText jobRole resumeAnalysis");

    if (isGeminiConfigured()) {
      try {
        const aiQuestions = await GeminiService.generateInterviewQuestions({
          jobRole: data.jobRole,
          difficulty,
          count,
          resumeSnippet: user?.resumeText || user?.resumeAnalysis?.summary,
        });
        questionTexts = aiQuestions.map((q) => q.question);
        aiGenerated = true;
        logger.info(`AI generated ${questionTexts.length} questions for ${data.jobRole}`);
      } catch (err) {
        logger.warn(`Gemini question generation failed, using fallback bank: ${(err as Error).message}`);
      }
    }

    if (!questionTexts.length) {
      questionTexts = pickQuestionsForRole(data.jobRole, count);
    }

    const questions = questionTexts.map((q) => ({
      question: q,
      answer: "",
      score: null,
      feedback: "",
    }));

    return PrepInterview.create({
      user: userId,
      title: `${data.jobRole} Interview${aiGenerated ? " (AI)" : ""}`,
      jobRole: data.jobRole,
      difficulty: difficulty as "Easy" | "Medium" | "Hard",
      questions,
      totalQuestions: questions.length,
      status: "pending",
    });
  }

  static async listByUser(userId: string) {
    return PrepInterview.find({ user: userId })
      .sort({ createdAt: -1 })
      .select("-questions");
  }

  static async getById(userId: string, id: string) {
    const interview = await PrepInterview.findOne({ _id: id, user: userId });
    if (!interview) throw new AppError("Interview not found", 404);
    return interview;
  }

  static async submitAnswer(
    userId: string,
    id: string,
    questionIndex: number,
    answer: string
  ) {
    const interview = await PrepInterview.findOne({ _id: id, user: userId });
    if (!interview) throw new AppError("Interview not found", 404);
    if (questionIndex < 0 || questionIndex >= interview.questions.length) {
      throw new AppError("Invalid question index", 400);
    }

    const question = interview.questions[questionIndex].question;
    let score: number;
    let feedback: string;

    if (isGeminiConfigured() && answer.trim().length > 0) {
      try {
        const evaluation = await GeminiService.evaluateAnswer({
          jobRole: interview.jobRole,
          difficulty: interview.difficulty,
          question,
          answer,
        });
        score = Math.round(Math.min(10, Math.max(1, evaluation.score)));
        feedback = evaluation.feedback;
      } catch (err) {
        logger.warn(`Gemini evaluation failed: ${(err as Error).message}`);
        ({ score, feedback } = LegacyInterviewService.heuristicScore(answer));
      }
    } else {
      ({ score, feedback } = LegacyInterviewService.heuristicScore(answer));
    }

    interview.questions[questionIndex].answer = answer;
    interview.questions[questionIndex].score = score;
    interview.questions[questionIndex].feedback = feedback;
    interview.answeredQuestions = interview.questions.filter((q) => q.answer).length;
    interview.status = "in-progress";

    if (interview.answeredQuestions === interview.totalQuestions) {
      const totalScore = interview.questions.reduce(
        (sum, q) => sum + (q.score || 0),
        0
      );
      interview.averageScore = parseFloat(
        (totalScore / interview.totalQuestions).toFixed(1)
      );
      interview.status = "completed";
      interview.completedAt = new Date();
    }

    await interview.save();
    return interview;
  }

  private static heuristicScore(answer: string) {
    const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
    const score = Math.min(10, Math.max(1, Math.round(wordCount / 5)));
    const feedback =
      wordCount < 10
        ? "Your answer is too brief. Try to elaborate more."
        : wordCount < 30
          ? "Good start! Add more detail and examples."
          : "Well answered! Keep practicing for consistency.";
    return { score, feedback };
  }

  static async delete(userId: string, id: string) {
    const interview = await PrepInterview.findOneAndDelete({ _id: id, user: userId });
    if (!interview) throw new AppError("Interview not found", 404);
    return interview;
  }
}
