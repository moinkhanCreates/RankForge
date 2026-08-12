import mongoose, { Schema, Document, Types } from "mongoose";

export interface IRound extends Document {
  contestId: Types.ObjectId;
  roundNumber: number;
  name: string;
  maxScore: number;
  date?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RoundSchema = new Schema<IRound>(
  {
    contestId: { type: Schema.Types.ObjectId, ref: "Contest", required: true },
    roundNumber: {
      type: Number,
      required: [true, "Round number is required"],
      min: [1, "Round number must be at least 1"],
    },
    name: { type: String, required: [true, "Round name is required"], trim: true },
    maxScore: {
      type: Number,
      required: [true, "Max score is required"],
      min: [1, "Max score must be greater than 0"],
    },
    date: { type: Date },
  },
  { timestamps: true }
);

// Prevent duplicate round numbers within the same contest
RoundSchema.index({ contestId: 1, roundNumber: 1 }, { unique: true });

export default mongoose.model<IRound>("Round", RoundSchema);