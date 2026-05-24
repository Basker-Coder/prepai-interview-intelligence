import mongoose, { Document, Schema } from "mongoose";

export interface IAdminSettings extends Document {
  key: string;
  value: Record<string, unknown>;
  category: string;
  description?: string;
  updatedBy?: mongoose.Types.ObjectId;
}

const adminSettingsSchema = new Schema<IAdminSettings>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, required: true },
    category: { type: String, required: true, index: true },
    description: String,
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const AdminSettings = mongoose.model<IAdminSettings>(
  "AdminSettings",
  adminSettingsSchema
);
