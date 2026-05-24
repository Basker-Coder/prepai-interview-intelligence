import mongoose, { Document, Schema } from "mongoose";

export interface IAIReportScores {
  overall: number;
  technical: number;
  communication: number;
  behavioral: number;
  confidence: number;
  problemSolving: number;
  domainKnowledge: number;
}

export interface IAIReport extends Document {
  sessionId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  scores: IAIReportScores;
  strengths: string[];
  weaknesses: string[];
  improvementRoadmap: string[];
  learningSuggestions: string[];
  roleReadiness: {
    score: number;
    summary: string;
    gaps: string[];
  };
  detailedAnalysis: string;
}

const reportScoresSchema = new Schema<IAIReportScores>(
  {
    overall: { type: Number, min: 0, max: 100, required: true },
    technical: { type: Number, min: 0, max: 100 },
    communication: { type: Number, min: 0, max: 100 },
    behavioral: { type: Number, min: 0, max: 100 },
    confidence: { type: Number, min: 0, max: 100 },
    problemSolving: { type: Number, min: 0, max: 100 },
    domainKnowledge: { type: Number, min: 0, max: 100 },
  },
  { _id: false }
);

const aiReportSchema = new Schema<IAIReport>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      unique: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    scores: { type: reportScoresSchema, required: true },
    strengths: [String],
    weaknesses: [String],
    improvementRoadmap: [String],
    learningSuggestions: [String],
    roleReadiness: {
      score: Number,
      summary: String,
      gaps: [String],
    },
    detailedAnalysis: String,
  },
  { timestamps: true }
);

aiReportSchema.index({ userId: 1, createdAt: -1 });

export const AIReport = mongoose.model<IAIReport>("AIReport", aiReportSchema);
