import { z } from "zod";
import { logger } from "../../config/logger";
import {
  getGeminiClient,
  getGeminiModel,
  isGeminiConfigured,
} from "./gemini.client";
import {
  interviewQuestionsPrompt,
  evaluateAnswerPrompt,
  resumeAnalysisPrompt,
} from "./prompts";

const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

const questionsSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      category: z.string().optional(),
      tips: z.string().optional(),
    })
  ),
});

const evaluationSchema = z.object({
  score: z.number().min(1).max(10),
  feedback: z.string(),
  strengths: z.array(z.string()).optional(),
  improvements: z.array(z.string()).optional(),
});

const resumeSchema = z.object({
  atsScore: z.number().min(0).max(100),
  extractedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  suggestions: z.array(z.string()),
  interviewTopics: z.array(z.string()),
  summary: z.string(),
});

const extractJson = (text: string): string => {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) return fence[1].trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1);
  return trimmed;
};

const generateText = async (prompt: string): Promise<string> => {
  const ai = getGeminiClient();
  const models = [getGeminiModel(), ...FALLBACK_MODELS].filter(
    (m, i, arr) => arr.indexOf(m) === i
  );

  let lastError: unknown;
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });
      const text = response.text;
      if (!text) throw new Error("Empty response from Gemini");
      return text;
    } catch (err) {
      lastError = err;
      logger.warn(`Gemini model ${model} failed: ${(err as Error).message}`);
    }
  }
  throw lastError;
};

export class GeminiService {
  static configured = isGeminiConfigured;

  static async generateInterviewQuestions(params: {
    jobRole: string;
    difficulty: string;
    count: number;
    resumeSnippet?: string;
  }): Promise<{ question: string; category?: string; tips?: string }[]> {
    const raw = await generateText(interviewQuestionsPrompt(params));
    const parsed = questionsSchema.parse(JSON.parse(extractJson(raw)));
    return parsed.questions.slice(0, params.count);
  }

  static async evaluateAnswer(params: {
    jobRole: string;
    difficulty: string;
    question: string;
    answer: string;
  }): Promise<z.infer<typeof evaluationSchema>> {
    const raw = await generateText(evaluateAnswerPrompt(params));
    return evaluationSchema.parse(JSON.parse(extractJson(raw)));
  }

  static async analyzeResume(
    resumeText: string,
    targetRole?: string
  ): Promise<z.infer<typeof resumeSchema>> {
    const raw = await generateText(resumeAnalysisPrompt(resumeText, targetRole));
    return resumeSchema.parse(JSON.parse(extractJson(raw)));
  }

  static async testConnection(): Promise<{ ok: boolean; model: string; reply: string }> {
    const ai = getGeminiClient();
    const model = getGeminiModel();
    const response = await ai.models.generateContent({
      model,
      contents: "Reply with exactly: PrepAI is connected",
    });
    return {
      ok: true,
      model,
      reply: response.text?.trim() ?? "",
    };
  }
}
