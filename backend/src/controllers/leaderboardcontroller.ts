import { Request, Response } from "express";
import mongoose, { PipelineStage } from "mongoose";
import Score from "../models/score";

export async function getLeaderboard(req: Request, res: Response) {
  try {
    const { contestId } = req.params;

    if (!contestId || typeof contestId !== "string") {
      return res.status(400).json({ message: "Invalid or missing contest ID" });
    }

    const contestObjectId = new mongoose.Types.ObjectId(contestId);

    const pipeline: PipelineStage[] = [
      // Only scores belonging to this contest
      { $match: { contestId: contestObjectId } },

      // Cumulative total per participant, across every round they've played —
      // this number is NEVER stored anywhere; it's computed fresh every request
      {
        $group: {
          _id: "$participantId",
          totalScore: { $sum: "$score" },
          roundsPlayed: { $sum: 1 },
        },
      },

      // Cumulative totals alone are meaningless without a name attached
      {
        $lookup: {
          from: "participants",
          localField: "_id",
          foreignField: "_id",
          as: "participant",
        },
      },
      { $unwind: "$participant" },

      {
        $project: {
          _id: 0,
          participantId: "$_id",
          name: "$participant.name",
          team: "$participant.team",
          totalScore: 1,
          roundsPlayed: 1,
        },
      },

      // One round trip, three independent views of the same grouped data
      {
        $facet: {
          // Full ranked leaderboard — rank computed inside MongoDB, not in app code
          leaderboard: [
            { $sort: { totalScore: -1 } },
            {
              $setWindowFields: {
                sortBy: { totalScore: -1 },
                output: { rank: { $rank: {} } },
              },
            },
          ],
          // Official bonus requirement: Top 3
          top3: [{ $sort: { totalScore: -1 } }, { $limit: 3 }],
          // Dashboard header stats
          stats: [
            {
              $group: {
                _id: null,
                totalParticipants: { $sum: 1 },
                averageScore: { $avg: "$totalScore" },
                highestScore: { $max: "$totalScore" },
              },
            },
          ],
        },
      },
    ];

    const result = await Score.aggregate(pipeline);

    // $facet always returns exactly one document, each branch as an array
    const { leaderboard, top3, stats } = result[0] || { leaderboard: [], top3: [], stats: [] };

    res.json({
      leaderboard,
      top3,
      stats: stats[0] || { totalParticipants: 0, averageScore: 0, highestScore: 0 },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}