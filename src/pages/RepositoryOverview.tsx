import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Code2, FileCode2, GitBranch, MessageSquareText, Network, RefreshCw, Target, Trash2 } from "lucide-react";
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
  const [reindexing, setReindexing] = useState(false);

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
      const [repository, indexStatus, repositoryFiles, repositoryStructure] = await Promise.all([
        getRepository(Number(id)),
        getIndexStatus(Number(id)),
        getRepositoryFiles(Number(id)),
        getRepositoryStructure(Number(id)),
      ]);
      setRepo(repository);
      setStatus(indexStatus);
      setFiles(repositoryFiles);
      setStructure(repositoryStructure);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not load repository");
    } finally {
      setLoading(false);
    }
  }

  async function reindexRepository() {
    if (!repo) return;
    setReindexing(true);
    setActionError("");
    try {
      await indexRepository(repo.id);
      await load();
    } catch (err: any) {
      setActionError(err.response?.data?.detail || "Could not re-index repository");
    } finally {
      setReindexing(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  const indexedFiles = status?.indexed_file_count ?? files.length;
  const languageCount = Object.keys(structure?.languages || {}).length;
  const statusClass = repo?.status === "completed" ? "status-pill-ready" : repo?.status === "failed" ? "status-pill-failed" : "status-pill-pending";
  const actions = [
    {
      to: `/repositories/${repo?.id}/chat`,
      title: "Codebase chat",
      description: "Ask questions and get answers grounded in your code.",
      icon: MessageSquareText,
      className: "repo-tool-chat",
    },
    {
      to: `/repositories/${repo?.id}/impact`,
      title: "Feature impact",
      description: "See which areas may change when you build a feature.",
      icon: Target,
      className: "repo-tool-impact",
    },
    {
      to: `/repositories/${repo?.id}/structure`,
      title: "Repository structure",
      description: "Explore the folders, files, and languages in this project.",
      icon: Network,
      className: "repo-tool-structure",
    },
  ];

  return (
    <div className="page-wrap mx-auto w-full max-w-7xl px-5 py-7 sm:px-8 md:px-10 md:py-10">
      <BackLink to="/" label="Back to dashboard" />
      {loading && <LoadingState label="Loading repository details..." />}
      {error && <ErrorState message={error} />}
      {actionError && <div className="mb-5"><ErrorState message={actionError} /></div>}

      {!loading && !error && repo && (
        <>
          <section className="repository-hero mb-7 flex flex-col justify-between gap-6 rounded-3xl p-5 sm:p-7 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <p className="eyebrow">REPOSITORY OVERVIEW</p>
              <h1 className="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-3xl">{repo.full_name}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{repo.description || "No description provided for this repository."}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="repo-meta-chip"><GitBranch className="h-3.5 w-3.5" />{repo.default_branch}</span>
                <span className={`status-pill ${statusClass}`}><span className="status-dot" />{repo.status}</span>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button type="button" onClick={reindexRepository} disabled={reindexing || deleting} className="secondary-button disabled:cursor-not-allowed disabled:opacity-50">
                <RefreshCw className={`h-4 w-4 ${reindexing ? "animate-spin" : ""}`} />
                {reindexing ? "Re-indexing..." : "Re-index"}
              </button>
              <button
                type="button"
                onClick={removeRepository}
                disabled={deleting || reindexing}
                className="danger-button"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? "Removing..." : "Remove"}
              </button>
            </div>
          </section>

          <section className="mb-9">
            <div className="mb-4">
              <p className="eyebrow">AT A GLANCE</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight">Repository health</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="repo-stat-card">
                <span className="repo-stat-icon text-teal-200"><GitBranch className="h-[17px] w-[17px]" /></span>
                <p className="mt-4 text-xs text-slate-500">Index status</p>
                <p className="mt-1 truncate text-base font-semibold capitalize text-slate-100">{repo.status}</p>
              </div>
              <div className="repo-stat-card">
                <span className="repo-stat-icon text-sky-200"><FileCode2 className="h-[17px] w-[17px]" /></span>
                <p className="mt-4 text-xs text-slate-500">Indexed files</p>
                <p className="mt-1 truncate text-base font-semibold text-slate-100">{indexedFiles.toLocaleString()}</p>
              </div>
              <div className="repo-stat-card">
                <span className="repo-stat-icon text-violet-200"><Code2 className="h-[17px] w-[17px]" /></span>
                <p className="mt-4 text-xs text-slate-500">Languages detected</p>
                <p className="mt-1 truncate text-base font-semibold text-slate-100">{languageCount}</p>
              </div>
              <div className="repo-stat-card">
                <span className="repo-stat-icon text-amber-200"><RefreshCw className="h-[17px] w-[17px]" /></span>
                <p className="mt-4 text-xs text-slate-500">Latest commit</p>
                <p className="mt-1 truncate font-mono text-sm font-semibold text-slate-100">{repo.latest_commit_sha?.slice(0, 8) || "Not indexed"}</p>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4">
              <p className="eyebrow">AI WORKSPACE</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight">Explore this codebase</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {actions.map(({ to, title, description, icon: Icon, className }) => (
                <Link key={title} to={to} className={`group repo-tool-card ${className}`}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="repo-tool-icon"><Icon className="h-[18px] w-[18px]" /></span>
                    <ArrowRight className="mt-1 h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-1" />
                  </div>
                  <h3 className="mt-5 font-semibold text-slate-100">{title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-400">{description}</p>
                  <span className="mt-5 block text-xs font-medium text-slate-500">Open tool <span aria-hidden="true">→</span></span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
