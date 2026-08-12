import { Router } from "express";
import {
  createScore,
  getScoresByRound,
  updateScore,
  deleteScore,
} from "../controllers/scorecontroller";

const router = Router();

router.post("/scores", createScore);
router.get("/rounds/:roundId/scores", getScoresByRound);
router.put("/scores/:id", updateScore);
router.delete("/scores/:id", deleteScore);

export default router;