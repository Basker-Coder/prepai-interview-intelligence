import mongoose, { Document, Schema } from "mongoose";

export interface ICompanyMetadata {
  category: string;
  interviewStyle: string;
  dsaImportance: number;
  systemDesignImportance: number;
  behavioralFocus: number;
  communicationFocus: number;
  preferredTechnologies: string[];
  interviewRounds: string[];
  hiringDifficulty: number;
  expectedSkills: string[];
  commonTopics: string[];
}

export interface ICompany extends Document {
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  website?: string;
  metadata: ICompanyMetadata;
  isActive: boolean;
}

const companyMetadataSchema = new Schema<ICompanyMetadata>(
  {
    category: { type: String, default: "technology" },
    interviewStyle: { type: String, default: "structured" },
    dsaImportance: { type: Number, min: 0, max: 10, default: 5 },
    systemDesignImportance: { type: Number, min: 0, max: 10, default: 5 },
    behavioralFocus: { type: Number, min: 0, max: 10, default: 5 },
    communicationFocus: { type: Number, min: 0, max: 10, default: 5 },
    preferredTechnologies: [String],
    interviewRounds: [String],
    hiringDifficulty: { type: Number, min: 1, max: 10, default: 5 },
    expectedSkills: [String],
    commonTopics: [String],
  },
  { _id: false }
);

const companySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    logo: String,
    description: String,
    website: String,
    metadata: { type: companyMetadataSchema, default: () => ({}) },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

companySchema.index({ "metadata.category": 1 });
companySchema.index({ name: "text", description: "text" });

export const Company = mongoose.model<ICompany>("Company", companySchema);
