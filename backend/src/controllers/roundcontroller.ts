import { Request, Response } from "express";
import Round from "../models/round";
import Score from "../models/score";

export async function createRound(req: Request, res: Response) {
  try {
    const { contestId } = req.params;

    if (!contestId || typeof contestId !== "string") {
      return res.status(400).json({ message: "Invalid or missing contest ID" });
    }

    const { roundNumber, name, maxScore, date } = req.body;
    const round = await Round.create({ contestId, roundNumber, name, maxScore, date });
    res.status(201).json(round);
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "That round number already exists for this contest" });
    }
    res.status(400).json({ message: error.message });
  }
}

export async function getRoundsByContest(req: Request, res: Response) {
  try {
    const { contestId } = req.params;

    if (!contestId || typeof contestId !== "string") {
      return res.status(400).json({ message: "Invalid or missing contest ID" });
    }

    const rounds = await Round.find({ contestId }).sort({ roundNumber: 1 });
    res.json(rounds);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateRound(req: Request, res: Response) {
  try {
    const round = await Round.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!round) return res.status(404).json({ message: "Round not found" });
    res.json(round);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteRound(req: Request, res: Response) {
  try {
    const round = await Round.findByIdAndDelete(req.params.id);
    if (!round) return res.status(404).json({ message: "Round not found" });
    await Score.deleteMany({ roundId: round._id });
    res.json({ message: "Round and its scores deleted" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}