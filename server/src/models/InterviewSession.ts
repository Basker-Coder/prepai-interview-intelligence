import mongoose, { Document, Schema } from "mongoose";

export type SessionStatus =
  | "scheduled"
  | "in_progress"
  | "paused"
  | "completed"
  | "cancelled";

export interface IInterviewConfig {
  companyId: mongoose.Types.ObjectId;
  roleId?: mongoose.Types.ObjectId;
  specialization: string;
  experienceLevel: string;
  interviewType: string;
  difficulty: number;
  targetQuestionCount: number;
}

export interface ISessionContext {
  currentDifficulty: number;
  questionsAsked: number;
  performanceTrend: "improving" | "stable" | "declining";
  topicsCovered: string[];
  memorySummary?: string;
}

export interface IInterviewSession extends Document {
  userId: mongoose.Types.ObjectId;
  config: IInterviewConfig;
  status: SessionStatus;
  context: ISessionContext;
  startedAt?: Date;
  completedAt?: Date;
  durationSeconds?: number;
  videoUrl?: string;
  audioUrl?: string;
  questions: mongoose.Types.ObjectId[];
  reportId?: mongoose.Types.ObjectId;
}

const interviewConfigSchema = new Schema<IInterviewConfig>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    roleId: { type: Schema.Types.ObjectId, ref: "JobRole" },
    specialization: { type: String, required: true },
    experienceLevel: { type: String, required: true },
    interviewType: { type: String, required: true },
    difficulty: { type: Number, min: 1, max: 10, default: 5 },
    targetQuestionCount: { type: Number, default: 8 },
  },
  { _id: false }
);

const sessionContextSchema = new Schema<ISessionContext>(
  {
    currentDifficulty: { type: Number, default: 5 },
    questionsAsked: { type: Number, default: 0 },
    performanceTrend: {
      type: String,
      enum: ["improving", "stable", "declining"],
      default: "stable",
    },
    topicsCovered: [String],
    memorySummary: String,
  },
  { _id: false }
);

const interviewSessionSchema = new Schema<IInterviewSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    config: { type: interviewConfigSchema, required: true },
    status: {
      type: String,
      enum: ["scheduled", "in_progress", "paused", "completed", "cancelled"],
      default: "scheduled",
      index: true,
    },
    context: { type: sessionContextSchema, default: () => ({}) },
    startedAt: Date,
    completedAt: Date,
    durationSeconds: Number,
    videoUrl: String,
    audioUrl: String,
    questions: [{ type: Schema.Types.ObjectId, ref: "Question" }],
    reportId: { type: Schema.Types.ObjectId, ref: "AIReport" },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ userId: 1, createdAt: -1 });
interviewSessionSchema.index({ "config.companyId": 1, status: 1 });

export const InterviewSession = mongoose.model<IInterviewSession>(
  "InterviewSession",
  interviewSessionSchema
);
