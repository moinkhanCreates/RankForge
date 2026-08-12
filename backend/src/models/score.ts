import mongoose, { Schema, Document, Types } from "mongoose";

export interface IScore extends Document {
  contestId: Types.ObjectId;
  roundId: Types.ObjectId;
  participantId: Types.ObjectId;
  score: number;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ScoreSchema = new Schema<IScore>(
  {
    contestId: { type: Schema.Types.ObjectId, ref: "Contest", required: true },
    roundId: { type: Schema.Types.ObjectId, ref: "Round", required: true },
    participantId: { type: Schema.Types.ObjectId, ref: "Participant", required: true },
    score: {
      type: Number,
      required: [true, "Score is required"],
      min: [0, "Score cannot be negative"],
    },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One score per participant per round — prevents duplicate entries at the DB level
ScoreSchema.index({ roundId: 1, participantId: 1 }, { unique: true });

// Matches our real query pattern: "all scores for a participant within a contest"
ScoreSchema.index({ contestId: 1, participantId: 1 });

// Supports sorting/filtering by score value (leaderboard queries)
ScoreSchema.index({ score: -1 });

export default mongoose.model<IScore>("Score", ScoreSchema);