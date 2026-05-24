import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcryptjs";
import { USER_ROLES, UserRole } from "../constants/roles";
import { ExperienceLevel } from "../constants/specializations";

export interface IEducation {
  institution: string;
  degree: string;
  field?: string;
  startYear?: number;
  endYear?: number;
}

export interface IExperience {
  company: string;
  title: string;
  startDate?: Date;
  endDate?: Date;
  current?: boolean;
  description?: string;
}

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  profileImage?: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  education: IEducation[];
  experience: IExperience[];
  skills: string[];
  targetCompanies: mongoose.Types.ObjectId[];
  specialization?: string;
  experienceLevel: ExperienceLevel;
  interviewHistory: mongoose.Types.ObjectId[];
  resumes: mongoose.Types.ObjectId[];
  lastLoginAt?: Date;
  isActive: boolean;
  /** PrepAI legacy fields */
  resumePath?: string | null;
  resumeName?: string | null;
  resumeText?: string;
  resumeAnalysis?: {
    atsScore: number;
    extractedSkills: string[];
    missingSkills: string[];
    suggestions: string[];
    interviewTopics: string[];
    summary: string;
    analyzedAt: Date;
  };
  jobRole?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
  fullName: string;
  createdAt: Date;
  updatedAt: Date;
}

const educationSchema = new Schema<IEducation>(
  {
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    field: String,
    startYear: Number,
    endYear: Number,
  },
  { _id: false }
);

const experienceSchema = new Schema<IExperience>(
  {
    company: { type: String, required: true },
    title: { type: String, required: true },
    startDate: Date,
    endDate: Date,
    current: { type: Boolean, default: false },
    description: String,
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false, minlength: 8 },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.CANDIDATE,
      index: true,
    },
    profileImage: String,
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    education: [educationSchema],
    experience: [experienceSchema],
    skills: [{ type: String, trim: true }],
    targetCompanies: [{ type: Schema.Types.ObjectId, ref: "Company" }],
    specialization: String,
    experienceLevel: {
      type: String,
      enum: ["intern", "entry", "mid", "senior", "lead", "principal"],
      default: "entry",
    },
    interviewHistory: [{ type: Schema.Types.ObjectId, ref: "InterviewSession" }],
    resumes: [{ type: Schema.Types.ObjectId, ref: "ResumeAnalysis" }],
    lastLoginAt: Date,
    isActive: { type: Boolean, default: true },
    resumePath: { type: String, default: null },
    resumeName: { type: String, default: null },
    resumeText: { type: String, default: "" },
    resumeAnalysis: {
      atsScore: Number,
      extractedSkills: [String],
      missingSkills: [String],
      suggestions: [String],
      interviewTopics: [String],
      summary: String,
      analyzedAt: Date,
    },
    jobRole: { type: String, default: "" },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, createdAt: -1 });
userSchema.index({ specialization: 1 });

userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model<IUser>("User", userSchema);
