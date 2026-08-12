import { Request, Response } from "express";
import mongoose from "mongoose";
import Score from "../models/score";
import Round from "../models/round";

export async function createScore(req: Request, res: Response) {
  try {
    const { contestId, roundId, participantId, score } = req.body;

    const round = await Round.findById(roundId);
    if (!round) return res.status(404).json({ message: "Round not found" });
    if (score > round.maxScore) {
      return res.status(400).json({
        message: `Score cannot exceed this round's max score of ${round.maxScore}`,
      });
    }

    const newScore = await Score.create({ contestId, roundId, participantId, score });
    res.status(201).json(newScore);
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "This participant already has a score for this round" });
    }
    res.status(400).json({ message: error.message });
  }
}

export async function getScoresByRound(req: Request, res: Response) {
  try {
    const { roundId } = req.params;

    if (!roundId || typeof roundId !== "string") {
      return res.status(400).json({ message: "Invalid or missing round ID" });
    }

    // $lookup joins each score...

    // $lookup joins each score with its participant document, so the
    // response carries a real name instead of a raw ObjectId
    const scores = await Score.aggregate([
      { $match: { roundId: new mongoose.Types.ObjectId(roundId) } },
      {
        $lookup: {
          from: "participants",
          localField: "participantId",
          foreignField: "_id",
          as: "participant",
        },
      },
      { $unwind: "$participant" },
      {
        $project: {
          score: 1,
          submittedAt: 1,
          "participant.name": 1,
          "participant.team": 1,
        },
      },
      { $sort: { score: -1 } },
    ]);

    res.json(scores);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateScore(req: Request, res: Response) {
  try {
    const { score } = req.body;
    const existing = await Score.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Score not found" });

    const round = await Round.findById(existing.roundId);
    if (round && score > round.maxScore) {
      return res.status(400).json({
        message: `Score cannot exceed this round's max score of ${round.maxScore}`,
      });
    }

    existing.score = score;
    await existing.save();
    res.json(existing);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteScore(req: Request, res: Response) {
  try {
    const scoreDoc = await Score.findByIdAndDelete(req.params.id);
    if (!scoreDoc) return res.status(404).json({ message: "Score not found" });
    res.json({ message: "Score deleted" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}