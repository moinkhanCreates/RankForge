import { Router } from "express";
import {
  createParticipant,
  getParticipantsByContest,
  updateParticipant,
  deleteParticipant,
} from "../controllers/participantscontroller";

const router = Router();

router.post("/contests/:contestId/participants", createParticipant);
router.get("/contests/:contestId/participants", getParticipantsByContest);
router.put("/participants/:id", updateParticipant);
router.delete("/participants/:id", deleteParticipant);

export default router;