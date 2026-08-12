import mongoose, { Schema, Document } from "mongoose";

export interface IContest extends Document {
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  status: "upcoming" | "active" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const ContestSchema = new Schema<IContest>(
  {
    name: {
      type: String,
      required: [true, "Contest name is required"],
      trim: true,
      minlength: [3, "Contest name must be at least 3 characters"],
    },
    description: { type: String, trim: true, default: "" },
    startDate: { type: Date },
    endDate: { type: Date },
    status: {
      type: String,
      enum: ["upcoming", "active", "completed"],
      default: "upcoming",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IContest>("Contest", ContestSchema);