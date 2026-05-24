import mongoose, { Document, Schema } from "mongoose";

export interface IQuestion extends Document {
  sessionId: mongoose.Types.ObjectId;
  order: number;
  type: string;
  category: string;
  difficulty: number;
  content: string;
  followUpHints?: string[];
  expectedTopics?: string[];
  timeLimitSeconds?: number;
  answerId?: mongoose.Types.ObjectId;
}

const questionSchema = new Schema<IQuestion>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      index: true,
    },
    order: { type: Number, required: true },
    type: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: Number, min: 1, max: 10, default: 5 },
    content: { type: String, required: true },
    followUpHints: [String],
    expectedTopics: [String],
    timeLimitSeconds: Number,
    answerId: { type: Schema.Types.ObjectId, ref: "Answer" },
  },
  { timestamps: true }
);

questionSchema.index({ sessionId: 1, order: 1 });

export const Question = mongoose.model<IQuestion>("Question", questionSchema);
