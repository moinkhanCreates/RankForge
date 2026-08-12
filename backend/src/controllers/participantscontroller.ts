import { Request, Response } from "express";
import Participant from "../models/participants";
import Score from "../models/score";

export async function createParticipant(req: Request, res: Response) {
  try {
    const { contestId } = req.params;

    if (!contestId || typeof contestId !== "string") {
      return res.status(400).json({ message: "Invalid or missing contest ID" });
    }

    const { name, team } = req.body;
    const participant = await Participant.create({ contestId, name, team });
    res.status(201).json(participant);
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "A participant with that name already exists in this contest" });
    }
    res.status(400).json({ message: error.message });
  }
}

export async function getParticipantsByContest(req: Request, res: Response) {
  try {
    const { contestId } = req.params;

    if (!contestId || typeof contestId !== "string") {
      return res.status(400).json({ message: "Invalid or missing contest ID" });
    }

    const participants = await Participant.find({ contestId }).sort({ name: 1 });
    res.json(participants);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateParticipant(req: Request, res: Response) {
  try {
    const participant = await Participant.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!participant) return res.status(404).json({ message: "Participant not found" });
    res.json(participant);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function deleteParticipant(req: Request, res: Response) {
  try {
    const participant = await Participant.findByIdAndDelete(req.params.id);
    if (!participant) return res.status(404).json({ message: "Participant not found" });
    await Score.deleteMany({ participantId: participant._id });
    res.json({ message: "Participant and their scores deleted" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}