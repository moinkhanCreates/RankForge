import { Router } from "express";
import { getLeaderboard } from "../controllers/leaderboardcontroller";

const router = Router();

router.get("/contests/:contestId/leaderboard", getLeaderboard);

export default router;