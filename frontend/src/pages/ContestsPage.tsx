import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

// Inline type to replace missing "../types" import
export interface Contest {
  _id: string;
  name: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

function ContestsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadContests() {
    setLoading(true);
    try {
      const res = await api.get<Contest[]>("/contests");
      setContests(res.data);
    } catch {
      setError("Could not load contests. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContests();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.post("/contests", { name });
      setName("");
      loadContests();
    } catch {
      setError("Failed to create contest");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">RankForge — Contests</h1>

        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New contest name"
            className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-sm font-medium transition"
          >
            Create Contest
          </button>
        </form>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        {loading ? (
          <p className="text-slate-400 text-sm">Loading contests…</p>
        ) : contests.length === 0 ? (
          <p className="text-slate-400 text-sm">No contests yet — create one above.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {contests.map((c) => (
              <li key={c._id}>
                <Link
                  to={`/contests/${c._id}`}
                  className="block rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500 px-5 py-4 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-xs uppercase tracking-wide text-slate-400">{c.status}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ContestsPage;