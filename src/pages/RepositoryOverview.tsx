import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { GitBranch, Network, MessageSquareText, Target } from "lucide-react";
import { Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ErrorState, LoadingState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { deleteRepository, getIndexStatus, getRepository, getRepositoryFiles, getRepositoryStructure, indexRepository } from "../services/repositories";
import type { Repository, RepositoryFile } from "../types";

export function RepositoryOverview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [repo, setRepo] = useState<Repository>();
  const [status, setStatus] = useState<any>();
  const [files, setFiles] = useState<RepositoryFile[]>([]);
  const [structure, setStructure] = useState<any>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function removeRepository() {
    if (!repo) return;
    const confirmed = window.confirm(
      `Remove ${repo.full_name} from RepoMind? This permanently deletes its local index, conversations, and analysis reports. The GitHub repository itself will not be affected.`,
    );
    if (!confirmed) return;

    setDeleting(true);
    setActionError("");
    try {
      await deleteRepository(repo.id);
      navigate("/");
    } catch (err: any) {
      setActionError(err.response?.data?.detail || "Could not remove repository");
      setDeleting(false);
    }
  }

  async function load() {
    if (!id) return;
    setLoading(true);
    try {
      const [r, s, f, st] = await Promise.all([
        getRepository(Number(id)), getIndexStatus(Number(id)), getRepositoryFiles(Number(id)), getRepositoryStructure(Number(id)),
      ]);
      setRepo(r); setStatus(s); setFiles(f); setStructure(st);
    } catch (err: any) { setError(err.response?.data?.detail || "Could not load repository"); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [id]);

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-10">
      <BackLink to="/" label="Back to dashboard" />
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {actionError && <div className="mb-5"><ErrorState message={actionError} /></div>}
      {!loading && !error && repo && <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-sm text-cyan-400"><GitBranch className="mr-1 inline h-4 w-4" />{repo.default_branch}</p><h1 className="mt-1 text-3xl font-semibold">{repo.full_name}</h1><p className="mt-2 text-slate-400">{repo.description || "No description"}</p></div>
        <div className="flex gap-2">
          <button onClick={async () => { await indexRepository(repo.id); await load(); }} className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800">Re-index</button>
          <button
            type="button"
            onClick={removeRepository}
            disabled={deleting}
            className="flex items-center gap-2 rounded-lg border border-red-900/60 px-4 py-2 text-sm text-red-300 hover:bg-red-950/40 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Removing..." : "Remove"}
          </button>
        </div>
      </div>
      <section className="mt-8 grid gap-4 md:grid-cols-4">
        {[["Status", repo.status], ["Indexed files", status?.indexed_file_count || 0], ["Commit", repo.latest_commit_sha?.slice(0, 8) || "Not indexed"], ["Languages", Object.keys(structure?.languages || {}).length]].map(([label, value]) => (
          <div key={String(label)} className="rounded-xl border border-slate-800 bg-panel p-4"><p className="text-xs uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 truncate font-medium">{value}</p></div>
        ))}
      </section>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        <Link to={`/repositories/${repo.id}/chat`} className="rounded-xl border border-slate-800 bg-panel p-5 hover:border-cyan-700"><MessageSquareText className="h-5 w-5 text-cyan-400" /><p className="mt-4 font-medium">Codebase chat</p></Link>
        <Link to={`/repositories/${repo.id}/impact`} className="rounded-xl border border-slate-800 bg-panel p-5 hover:border-violet-700"><Target className="h-5 w-5 text-violet-400" /><p className="mt-4 font-medium">Feature impact</p></Link>
        <Link to={`/repositories/${repo.id}/structure`} className="rounded-xl border border-slate-800 bg-panel p-5 hover:border-emerald-700"><Network className="h-5 w-5 text-emerald-400" /><p className="mt-4 font-medium">Repository structure</p></Link>
      </div>
      </>}
    </div>
  );
}
