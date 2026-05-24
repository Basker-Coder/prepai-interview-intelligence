import mongoose, { Document, Schema } from "mongoose";

export interface IJobRole extends Document {
  title: string;
  slug: string;
  specialization: string;
  description?: string;
  requiredSkills: string[];
  experienceLevels: string[];
  companies: mongoose.Types.ObjectId[];
  isActive: boolean;
}

const jobRoleSchema = new Schema<IJobRole>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    specialization: { type: String, required: true, index: true },
    description: String,
    requiredSkills: [String],
    experienceLevels: [String],
    companies: [{ type: Schema.Types.ObjectId, ref: "Company" }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

jobRoleSchema.index({ title: "text", specialization: 1 });

export const JobRole = mongoose.model<IJobRole>("JobRole", jobRoleSchema);
