import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Braces, GitBranch, MessageSquareText, Plus, SearchCheck, Sparkles, Trash2 } from "lucide-react";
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

  if (loading) return <div className="p-8 md:p-12"><LoadingState /></div>;
  if (error) return <div className="p-8 md:p-12"><ErrorState message={error} /></div>;

  const indexedCount = repos.filter((repo) => repo.status === "completed").length;

  return (
    <div className="page-wrap mx-auto w-full min-w-0 max-w-7xl px-5 py-7 sm:px-8 md:px-10 md:py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow"><span className="status-dot" /> YOUR WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-[2rem]">Good to see you<span className="text-teal-300">.</span></h1>
          <p className="mt-2 text-sm text-slate-400">A clearer view of everything you’re building.</p>
        </div>
        <Link to="/repositories/new" className="primary-button">
          <Plus className="h-4 w-4" /> Connect repository
        </Link>
      </header>

      <section className="hero-panel relative mb-7 overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="hero-glow" aria-hidden="true" />
        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200/15 bg-teal-200/[0.06] px-3 py-1.5 text-xs font-medium text-teal-100">
            <Sparkles className="h-3.5 w-3.5" /> Your AI codebase companion
          </div>
          <h2 className="max-w-xl text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
            Understand your code,<br className="hidden sm:block" /> not just read it.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300/75">
            Connect a repository to chat with your code, map its structure, and explore the impact of what you want to build.
          </p>
          <Link to="/repositories/new" className="secondary-button mt-6">
            Get started <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <span className="orbit-ring orbit-ring-one" />
          <span className="orbit-ring orbit-ring-two" />
          <span className="orbit-core"><Braces className="h-8 w-8" /></span>
          <span className="orbit-node orbit-node-one"><GitBranch className="h-4 w-4" /></span>
          <span className="orbit-node orbit-node-two"><Sparkles className="h-4 w-4" /></span>
        </div>
      </section>

      {actionError && <div className="mb-5"><ErrorState message={actionError} /></div>}

      <section className="mb-9 grid gap-3 sm:grid-cols-3">
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-icon text-teal-200"><GitBranch className="h-[18px] w-[18px]" /></span>
            <ArrowUpRight className="h-4 w-4 text-slate-600" />
          </div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{repos.length}</p>
          <p className="mt-1 text-sm text-slate-400">Connected repositories</p>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-icon text-sky-200"><SearchCheck className="h-[18px] w-[18px]" /></span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-300"><ArrowUpRight className="h-3 w-3" /> Ready</span>
          </div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{indexedCount}<span className="ml-1 text-lg font-normal text-slate-500">/ {repos.length}</span></p>
          <p className="mt-1 text-sm text-slate-400">Repositories indexed</p>
        </div>
        <div className="metric-card">
          <div className="flex items-center justify-between">
            <span className="metric-icon text-violet-200"><MessageSquareText className="h-[18px] w-[18px]" /></span>
            <ArrowDownRight className="h-4 w-4 text-slate-600" />
          </div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{conversations.length}</p>
          <p className="mt-1 text-sm text-slate-400">Recent conversations</p>
        </div>
      </section>

      <section className="min-w-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">YOUR CODEBASES</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight">Recent repositories</h2>
          </div>
          {repos.length > 0 && <span className="text-xs text-slate-500">{repos.length} total</span>}
        </div>

        {repos.length === 0 ? (
          <div className="empty-panel rounded-2xl px-6 py-12 text-center sm:py-16">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.035] text-teal-200">
              <GitBranch className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-medium text-slate-100">Your workspace is ready</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">Connect your first GitHub repository and let RepoMind map the code behind it.</p>
            <Link to="/repositories/new" className="primary-button mt-5"><Plus className="h-4 w-4" /> Add your first repository</Link>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-3">
            {repos.slice(0, 6).map((repo) => (
              <div key={repo.id} className="repo-row group flex w-full min-w-0 items-center gap-3 rounded-2xl px-4 py-4 sm:px-5">
                <Link to={`/repositories/${repo.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="repo-icon"><Braces className="h-[18px] w-[18px]" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-slate-100 transition-colors group-hover:text-teal-100">{repo.full_name}</p>
                    <p className="mt-1 line-clamp-1 break-words text-sm text-slate-500">{repo.description || "No description provided"}</p>
                  </div>
                  <span className={`status-pill shrink-0 ${repo.status === "completed" ? "status-pill-ready" : "status-pill-pending"}`}>
                    <span className="status-dot" />{repo.status === "completed" ? "Indexed" : repo.status}
                  </span>
                </Link>
                <button
                  type="button"
                  title={`Remove ${repo.full_name}`}
                  aria-label={`Remove ${repo.full_name}`}
                  disabled={deletingId === repo.id}
                  onClick={() => removeRepository(repo)}
                  className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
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
