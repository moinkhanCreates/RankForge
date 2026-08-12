import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import contestRoutes from "./routes/contestroutes";
import roundRoutes from "./routes/roundroutes";
import participantRoutes from "./routes/participantsroutes";
import scoreRoutes from "./routes/scoreroutes";
import leaderboardRoutes from "./routes/leaderboardroutes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "RankForge backend is running" });
});

app.use("/api/contests", contestRoutes);
app.use("/api", roundRoutes);
app.use("/api", participantRoutes);
app.use("/api", scoreRoutes);
app.use("/api", leaderboardRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});