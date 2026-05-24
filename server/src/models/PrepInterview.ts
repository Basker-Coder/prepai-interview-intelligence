import mongoose, { Document, Schema } from "mongoose";

export interface IPrepQuestion {
  question: string;
  answer: string;
  score: number | null;
  feedback: string;
}

export interface IPrepInterview extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  jobRole: string;
  difficulty: "Easy" | "Medium" | "Hard";
  questions: IPrepQuestion[];
  totalQuestions: number;
  answeredQuestions: number;
  averageScore: number | null;
  status: "pending" | "in-progress" | "completed";
  completedAt: Date | null;
}

const questionSchema = new Schema<IPrepQuestion>(
  {
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    score: { type: Number, default: null },
    feedback: { type: String, default: "" },
  },
  { _id: false }
);

const prepInterviewSchema = new Schema<IPrepInterview>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    jobRole: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },
    questions: [questionSchema],
    totalQuestions: { type: Number, default: 0 },
    answeredQuestions: { type: Number, default: 0 },
    averageScore: { type: Number, default: null },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed"],
      default: "pending",
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

prepInterviewSchema.index({ user: 1, createdAt: -1 });

export const PrepInterview = mongoose.model<IPrepInterview>(
  "PrepInterview",
  prepInterviewSchema,
  "interviews"
);
