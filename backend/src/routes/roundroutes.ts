import { Router } from "express";
import {
  createRound,
  getRoundsByContest,
  updateRound,
  deleteRound,
} from "../controllers/roundcontroller";

const router = Router();

router.post("/contests/:contestId/rounds", createRound);
router.get("/contests/:contestId/rounds", getRoundsByContest);
router.put("/rounds/:id", updateRound);
router.delete("/rounds/:id", deleteRound);

export default router;