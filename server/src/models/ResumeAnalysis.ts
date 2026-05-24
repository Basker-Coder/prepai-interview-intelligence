import mongoose, { Document, Schema } from "mongoose";

export interface IResumeAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  fileName: string;
  fileUrl: string;
  parsedText?: string;
  atsScore: number;
  extractedSkills: string[];
  missingSkills: string[];
  keywordAnalysis: { keyword: string; count: number; relevance: number }[];
  companyMatches: {
    companyId: mongoose.Types.ObjectId;
    matchScore: number;
    gaps: string[];
  }[];
  suggestions: string[];
  interviewTopics: string[];
  learningRoadmap: string[];
}

const resumeAnalysisSchema = new Schema<IResumeAnalysis>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    parsedText: String,
    atsScore: { type: Number, min: 0, max: 100, default: 0 },
    extractedSkills: [String],
    missingSkills: [String],
    keywordAnalysis: [
      {
        keyword: String,
        count: Number,
        relevance: Number,
      },
    ],
    companyMatches: [
      {
        companyId: { type: Schema.Types.ObjectId, ref: "Company" },
        matchScore: Number,
        gaps: [String],
      },
    ],
    suggestions: [String],
    interviewTopics: [String],
    learningRoadmap: [String],
  },
  { timestamps: true }
);

export const ResumeAnalysis = mongoose.model<IResumeAnalysis>(
  "ResumeAnalysis",
  resumeAnalysisSchema
);
