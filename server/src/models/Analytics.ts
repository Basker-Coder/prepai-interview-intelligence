import mongoose, { Document, Schema } from "mongoose";

export interface IAnalytics extends Document {
  userId: mongoose.Types.ObjectId;
  period: "daily" | "weekly" | "monthly";
  periodStart: Date;
  metrics: {
    interviewsCompleted: number;
    averageOverallScore: number;
    averageTechnicalScore: number;
    averageCommunicationScore: number;
    totalPracticeMinutes: number;
    companyPerformance: Record<string, number>;
    skillPerformance: Record<string, number>;
    readinessScore: number;
  };
}

const analyticsSchema = new Schema<IAnalytics>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    period: { type: String, enum: ["daily", "weekly", "monthly"], required: true },
    periodStart: { type: Date, required: true },
    metrics: {
      interviewsCompleted: { type: Number, default: 0 },
      averageOverallScore: { type: Number, default: 0 },
      averageTechnicalScore: { type: Number, default: 0 },
      averageCommunicationScore: { type: Number, default: 0 },
      totalPracticeMinutes: { type: Number, default: 0 },
      companyPerformance: { type: Map, of: Number, default: {} },
      skillPerformance: { type: Map, of: Number, default: {} },
      readinessScore: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

analyticsSchema.index({ userId: 1, period: 1, periodStart: -1 }, { unique: true });

export const Analytics = mongoose.model<IAnalytics>("Analytics", analyticsSchema);
