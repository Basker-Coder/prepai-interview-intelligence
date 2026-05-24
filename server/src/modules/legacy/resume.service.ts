import fs from "fs";
import path from "path";
import { User } from "../../models/User";
import { AppError } from "../../utils/AppError";
import { extractTextFromFile } from "../../services/ai/document.parser";
import { GeminiService } from "../../services/ai/gemini.service";
import { isGeminiConfigured } from "../../services/ai/gemini.client";
import { logger } from "../../config/logger";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export class LegacyResumeService {
  static ensureUploadDir() {
    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
  }

  static async saveUpload(
    userId: string,
    filename: string,
    originalName: string,
    mimeType?: string
  ) {
    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);

    if (user.resumePath) {
      const oldPath = path.join(UPLOAD_DIR, path.basename(user.resumePath));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const filePath = path.join(UPLOAD_DIR, filename);
    const resumeUrl = `/uploads/${filename}`;

    let resumeText = "";
    try {
      resumeText = await extractTextFromFile(filePath, mimeType);
    } catch (err) {
      logger.warn(`Resume text extraction failed: ${(err as Error).message}`);
    }

    user.resumePath = resumeUrl;
    user.resumeName = originalName;
    user.resumeText = resumeText;

    if (isGeminiConfigured() && resumeText.length > 50) {
      try {
        const analysis = await GeminiService.analyzeResume(
          resumeText,
          user.jobRole || user.specialization
        );
        user.resumeAnalysis = {
          ...analysis,
          analyzedAt: new Date(),
        };
      } catch (err) {
        logger.warn(`Resume AI analysis failed: ${(err as Error).message}`);
      }
    }

    await user.save();

    const updated = await User.findById(userId).select("-password");

    return { user: updated, resumeUrl, analysis: updated?.resumeAnalysis };
  }

  static async get(userId: string) {
    const user = await User.findById(userId).select(
      "resumePath resumeName resumeAnalysis"
    );
    if (!user?.resumePath) {
      throw new AppError("No resume uploaded yet", 404);
    }
    return {
      resumePath: user.resumePath,
      resumeName: user.resumeName,
      analysis: user.resumeAnalysis ?? null,
    };
  }

  static async analyze(userId: string) {
    const user = await User.findById(userId);
    if (!user?.resumePath) {
      throw new AppError("Upload a resume first", 400);
    }
    if (!isGeminiConfigured()) {
      throw new AppError("Gemini API is not configured", 503);
    }

    const filePath = path.join(UPLOAD_DIR, path.basename(user.resumePath));
    if (!user.resumeText && fs.existsSync(filePath)) {
      user.resumeText = await extractTextFromFile(filePath);
    }
    if (!user.resumeText || user.resumeText.length < 50) {
      throw new AppError(
        "Could not extract enough text from resume. Upload a PDF with selectable text.",
        400
      );
    }

    const analysis = await GeminiService.analyzeResume(
      user.resumeText,
      user.jobRole || user.specialization
    );
    user.resumeAnalysis = { ...analysis, analyzedAt: new Date() };
    await user.save();

    return user.resumeAnalysis;
  }

  static async remove(userId: string) {
    const user = await User.findById(userId);
    if (!user?.resumePath) {
      throw new AppError("No resume to delete", 404);
    }

    const filePath = path.join(UPLOAD_DIR, path.basename(user.resumePath));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    user.resumePath = null;
    user.resumeName = null;
    user.resumeText = "";
    user.resumeAnalysis = undefined;
    await user.save();
  }
}
