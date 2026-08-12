import mongoose, { Schema, Document, Types } from "mongoose";

export interface IParticipant extends Document {
  contestId: Types.ObjectId;
  name: string;
  team?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ParticipantSchema = new Schema<IParticipant>(
  {
    contestId: { type: Schema.Types.ObjectId, ref: "Contest", required: true },
    name: {
      type: String,
      required: [true, "Participant name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    team: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

// Prevent duplicate participant names within the same contest
ParticipantSchema.index({ contestId: 1, name: 1 }, { unique: true });

export default mongoose.model<IParticipant>("Participant", ParticipantSchema);