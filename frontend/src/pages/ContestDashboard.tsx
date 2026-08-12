import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";

// Types defined directly to eliminate import error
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
  rank: number;
  participantId: string;
  name: string;
  team?: string;
  roundsPlayed: number;
  totalScore: number;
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

function ContestDashboard() {
  const { id: contestId } = useParams<{ id: string }>();

  const [rounds, setRounds] = useState<Round[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(null);
  const [error, setError] = useState("");

  const [roundName, setRoundName] = useState("");
  const [roundNumber, setRoundNumber] = useState("");
  const [maxScore, setMaxScore] = useState("");

  const [participantName, setParticipantName] = useState("");
  const [participantTeam, setParticipantTeam] = useState("");

  const [scoreRoundId, setScoreRoundId] = useState("");
  const [scoreParticipantId, setScoreParticipantId] = useState("");
  const [scoreValue, setScoreValue] = useState("");

  async function loadAll() {
    try {
      const [roundsRes, participantsRes, leaderboardRes] = await Promise.all([
        api.get<Round[]>(`/contests/${contestId}/rounds`),
        api.get<Participant[]>(`/contests/${contestId}/participants`),
        api.get<LeaderboardResponse>(`/contests/${contestId}/leaderboard`),
      ]);
      setRounds(roundsRes.data);
      setParticipants(participantsRes.data);
      setLeaderboard(leaderboardRes.data);
    } catch {
      setError("Failed to load contest data");
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contestId]);

  async function addRound(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post(`/contests/${contestId}/rounds`, {
        roundNumber: Number(roundNumber),
        name: roundName,
        maxScore: Number(maxScore),
      });
      setRoundName("");
      setRoundNumber("");
      setMaxScore("");
      loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to add round");
    }
  }

  async function addParticipant(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post(`/contests/${contestId}/participants`, {
        name: participantName,
        team: participantTeam,
      });
      setParticipantName("");
      setParticipantTeam("");
      loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to add participant");
    }
  }

  async function recordScore(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post(`/scores`, {
        contestId,
        roundId: scoreRoundId,
        participantId: scoreParticipantId,
        score: Number(scoreValue),
      });
      setScoreValue("");
      loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to record score");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8 sm:px-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-10">
        <h1 className="text-2xl sm:text-3xl font-bold">Contest Dashboard</h1>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        {leaderboard && (
          <section>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <StatCard label="Participants" value={leaderboard.stats.totalParticipants} />
              <StatCard label="Average Score" value={Math.round(leaderboard.stats.averageScore || 0)} />
              <StatCard label="Highest Score" value={leaderboard.stats.highestScore || 0} />
            </div>

            <h2 className="text-lg font-semibold mb-3">🏆 Top 3</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {leaderboard.top3.map((entry, i) => (
                <div key={entry.participantId} className="rounded-lg bg-slate-900 border border-indigo-600/40 px-5 py-4">
                  <div className="text-sm text-slate-400">#{i + 1}</div>
                  <div className="font-semibold">{entry.name}</div>
                  <div className="text-indigo-400 text-xl font-bold">{entry.totalScore}</div>
                </div>
              ))}
            </div>

            <h2 className="text-lg font-semibold mb-3">Full Leaderboard</h2>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-sm">
                <thead className="bg-slate-900 text-slate-400 text-left">
                  <tr>
                    <th className="px-4 py-2">Rank</th>
                    <th className="px-4 py-2">Name</th>
                    <th className="px-4 py-2">Team</th>
                    <th className="px-4 py-2">Rounds Played</th>
                    <th className="px-4 py-2">Total Score</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.leaderboard.map((entry) => (
                    <tr key={entry.participantId} className="border-t border-slate-800">
                      <td className="px-4 py-2">{entry.rank}</td>
                      <td className="px-4 py-2">{entry.name}</td>
                      <td className="px-4 py-2 text-slate-400">{entry.team || "—"}</td>
                      <td className="px-4 py-2">{entry.roundsPlayed}</td>
                      <td className="px-4 py-2 font-semibold">{entry.totalScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <form onSubmit={addRound} className="rounded-lg bg-slate-900 border border-slate-800 p-4 flex flex-col gap-2">
            <h3 className="font-semibold mb-1">Add Round</h3>
            <input value={roundNumber} onChange={(e) => setRoundNumber(e.target.value)} placeholder="Round #" type="number" className="rounded bg-slate-800 px-3 py-2 text-sm" />
            <input value={roundName} onChange={(e) => setRoundName(e.target.value)} placeholder="Round name" className="rounded bg-slate-800 px-3 py-2 text-sm" />
            <input value={maxScore} onChange={(e) => setMaxScore(e.target.value)} placeholder="Max score" type="number" className="rounded bg-slate-800 px-3 py-2 text-sm" />
            <button className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-sm mt-1">Add Round</button>
          </form>

          <form onSubmit={addParticipant} className="rounded-lg bg-slate-900 border border-slate-800 p-4 flex flex-col gap-2">
            <h3 className="font-semibold mb-1">Add Participant</h3>
            <input value={participantName} onChange={(e) => setParticipantName(e.target.value)} placeholder="Name" className="rounded bg-slate-800 px-3 py-2 text-sm" />
            <input value={participantTeam} onChange={(e) => setParticipantTeam(e.target.value)} placeholder="Team (optional)" className="rounded bg-slate-800 px-3 py-2 text-sm" />
            <button className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-sm mt-1">Add Participant</button>
          </form>

          <form onSubmit={recordScore} className="rounded-lg bg-slate-900 border border-slate-800 p-4 flex flex-col gap-2">
            <h3 className="font-semibold mb-1">Record Score</h3>
            <select value={scoreRoundId} onChange={(e) => setScoreRoundId(e.target.value)} className="rounded bg-slate-800 px-3 py-2 text-sm">
              <option value="">Select round</option>
              {rounds.map((r) => (
                <option key={r._id} value={r._id}>{r.name} (max {r.maxScore})</option>
              ))}
            </select>
            <select value={scoreParticipantId} onChange={(e) => setScoreParticipantId(e.target.value)} className="rounded bg-slate-800 px-3 py-2 text-sm">
              <option value="">Select participant</option>
              {participants.map((p) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            <input value={scoreValue} onChange={(e) => setScoreValue(e.target.value)} placeholder="Score" type="number" className="rounded bg-slate-800 px-3 py-2 text-sm" />
            <button className="rounded bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-sm mt-1">Record Score</button>
          </form>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-slate-900 border border-slate-800 px-5 py-4">
      <div className="text-slate-400 text-sm">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}

export default ContestDashboard;