import { Router } from "express";
import {
  createContest,
  getContests,
  getContestById,
  updateContest,
  deleteContest,
} from "../controllers/contestcontroller";

const router = Router();

router.post("/", createContest);
router.get("/", getContests);
router.get("/:id", getContestById);
router.put("/:id", updateContest);
router.delete("/:id", deleteContest);

export default router;