import { useEffect, useState } from "react";
import { GitBranch, Plus, SearchCheck, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/States";
import { deleteRepository, listRepositories } from "../services/repositories";
import { listConversations } from "../services/chat";
import type { Conversation, Repository } from "../types";

export function Dashboard() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState<number>();

  useEffect(() => {
    Promise.all([listRepositories(), listConversations()])
      .then(([r, c]) => { setRepos(r); setConversations(c); })
      .catch((err) => setError(err.response?.data?.detail || "Could not load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  async function removeRepository(repo: Repository) {
    const confirmed = window.confirm(
      `Remove ${repo.full_name} from RepoMind? This permanently deletes its local index, conversations, and analysis reports. The GitHub repository itself will not be affected.`,
    );
    if (!confirmed) return;

    setDeletingId(repo.id);
    setActionError("");
    try {
      await deleteRepository(repo.id);
      setRepos((current) => current.filter((item) => item.id !== repo.id));
    } catch (err: any) {
      setActionError(err.response?.data?.detail || "Could not remove repository");
    } finally {
      setDeletingId(undefined);
    }
  }

  if (loading) return <div className="p-8"><LoadingState /></div>;
  if (error) return <div className="p-8"><ErrorState message={error} /></div>;

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl p-6 md:p-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-sm text-cyan-400">Workspace</p><h1 className="mt-1 text-3xl font-semibold">Dashboard</h1></div>
        <Link to="/repositories/new" className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-cyan-950"><Plus className="h-4 w-4" />Add repository</Link>
      </header>
      {actionError && <div className="mb-5"><ErrorState message={actionError} /></div>}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-panel p-5"><GitBranch className="h-5 w-5 text-cyan-400" /><p className="mt-5 text-3xl font-semibold">{repos.length}</p><p className="text-sm text-slate-400">Repositories</p></div>
        <div className="rounded-xl border border-slate-800 bg-panel p-5"><SearchCheck className="h-5 w-5 text-violet-400" /><p className="mt-5 text-3xl font-semibold">{repos.filter(r => r.status === "completed").length}</p><p className="text-sm text-slate-400">Indexed</p></div>
        <div className="rounded-xl border border-slate-800 bg-panel p-5"><p className="text-violet-400">Conversation</p><p className="mt-5 text-3xl font-semibold">{conversations.length}</p><p className="text-sm text-slate-400">Recent chats</p></div>
      </section>
      <section className="mt-8 min-w-0">
        <h2 className="text-lg font-semibold">Recent repositories</h2>
        {repos.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">No repositories connected yet.</div>
        ) : (
          <div className="mt-4 grid min-w-0 grid-cols-1 gap-3">
            {repos.slice(0, 6).map(repo => (
              <div key={repo.id} className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-slate-800 bg-panel px-5 py-4 hover:border-slate-600">
                <Link to={`/repositories/${repo.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium">{repo.full_name}</p>
                    <p className="mt-1 line-clamp-2 break-words text-sm text-slate-500">{repo.description || "No description"}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${repo.status === "completed" ? "bg-emerald-400/10 text-emerald-300" : "bg-slate-700 text-slate-300"}`}>{repo.status}</span>
                </Link>
                <button
                  type="button"
                  title={`Remove ${repo.full_name}`}
                  aria-label={`Remove ${repo.full_name}`}
                  disabled={deletingId === repo.id}
                  onClick={() => removeRepository(repo)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
