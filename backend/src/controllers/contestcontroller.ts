import { Request, Response } from "express";
import Contest from "../models/contest";
import Round from "../models/round";
import Participant from "../models/participants";
import Score from "../models/score";

export async function createContest(req: Request, res: Response) {
  try {
    const { name, description, startDate, endDate, status } = req.body;
    const contest = await Contest.create({ name, description, startDate, endDate, status });
    res.status(201).json(contest);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function getContests(req: Request, res: Response) {
  try {
    const contests = await Contest.find().sort({ createdAt: -1 });
    res.json(contests);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function getContestById(req: Request, res: Response) {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) return res.status(404).json({ message: "Contest not found" });
    res.json(contest);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateContest(req: Request, res: Response) {
  try {
    const contest = await Contest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!contest) return res.status(404).json({ message: "Contest not found" });
    res.json(contest);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteContest(req: Request, res: Response) {
  try {
    const contest = await Contest.findByIdAndDelete(req.params.id);
    if (!contest) return res.status(404).json({ message: "Contest not found" });

    // Cascade delete — keeps the database consistent, no orphaned documents
    await Round.deleteMany({ contestId: contest._id });
    await Participant.deleteMany({ contestId: contest._id });
    await Score.deleteMany({ contestId: contest._id });

    res.json({ message: "Contest and related data deleted" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}