export interface Contest {
  _id: string;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: "upcoming" | "active" | "completed";
}

export interface Round {
  _id: string;
  contestId: string;
  roundNumber: number;
  name: string;
  maxScore: number;
  date?: string;
}

export interface Participant {
  _id: string;
  contestId: string;
  name: string;
  team?: string;
}

export interface LeaderboardEntry {
  participantId: string;
  name: string;
  team?: string;
  totalScore: number;
  roundsPlayed: number;
  rank: number;
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[];
  top3: LeaderboardEntry[];
  stats: {
    totalParticipants: number;
    averageScore: number;
    highestScore: number;
  };
}