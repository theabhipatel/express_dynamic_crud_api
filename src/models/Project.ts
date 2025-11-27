import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProject extends Document {
  name: string;
  description?: string;
  status: "not_started" | "in_progress" | "completed" | "on_hold";
  startDate: Date;
  endDate?: Date;
  budget: number;
  clientName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed", "on_hold"],
      default: "not_started",
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    budget: { type: Number, required: true },
    clientName: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Project: Model<IProject> = mongoose.model<IProject>(
  "Project",
  ProjectSchema
);

export default Project;
