import mongoose, { Document, Schema } from "mongoose";

export interface IAnswerScores {
  technical: number;
  communication: number;
  behavioral: number;
  confidence: number;
  overall: number;
}

export interface IAnswer extends Document {
  questionId: mongoose.Types.ObjectId;
  sessionId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  transcript?: string;
  audioUrl?: string;
  videoSegmentUrl?: string;
  durationSeconds?: number;
  scores?: IAnswerScores;
  aiFeedback?: string;
  strengths?: string[];
  weaknesses?: string[];
}

const answerScoresSchema = new Schema<IAnswerScores>(
  {
    technical: { type: Number, min: 0, max: 100 },
    communication: { type: Number, min: 0, max: 100 },
    behavioral: { type: Number, min: 0, max: 100 },
    confidence: { type: Number, min: 0, max: 100 },
    overall: { type: Number, min: 0, max: 100 },
  },
  { _id: false }
);

const answerSchema = new Schema<IAnswer>(
  {
    questionId: {
      type: Schema.Types.ObjectId,
      ref: "Question",
      required: true,
      index: true,
    },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    transcript: String,
    audioUrl: String,
    videoSegmentUrl: String,
    durationSeconds: Number,
    scores: answerScoresSchema,
    aiFeedback: String,
    strengths: [String],
    weaknesses: [String],
  },
  { timestamps: true }
);

export const Answer = mongoose.model<IAnswer>("Answer", answerSchema);
