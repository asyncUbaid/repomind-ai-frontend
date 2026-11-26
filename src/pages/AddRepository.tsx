import { FormEvent, useState } from "react";
import { ArrowUpRight, Check, Github, GitBranch, LoaderCircle, LockKeyhole, Plus, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ErrorState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { addRepository, indexRepository } from "../services/repositories";

export function AddRepository() {
  const navigate = useNavigate();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const repo = await addRepository(url);
      await indexRepository(repo.id);
      navigate(`/repositories/${repo.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not connect repository");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-wrap mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 md:px-10 md:py-10">
      <BackLink to="/" label="Back to dashboard" />
      <header className="mb-8">
        <p className="eyebrow">REPOSITORY SETUP</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Bring your code into focus<span className="text-teal-300">.</span></h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Connect a GitHub repository and let RepoMind build an AI-ready map of your codebase.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="add-repo-hero relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-3">
          <div className="add-repo-glow" aria-hidden="true" />
          <div className="relative z-10">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-200/15 bg-teal-200/[0.07] text-teal-100">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-xs font-medium uppercase tracking-[0.15em] text-teal-100/80">A smarter way to explore</p>
            <h2 className="mt-3 max-w-md text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">Your repository, ready for a conversation.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300/75">Once indexed, your codebase becomes searchable context for questions, architecture insights, and feature impact analysis.</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Github, label: "Connect GitHub" },
                { icon: GitBranch, label: "Map structure" },
                { icon: Sparkles, label: "Ask your code" },
              ].map(({ icon: Icon, label }, index) => (
                <div key={label} className="setup-step">
                  <span className="setup-step-icon"><Icon className="h-4 w-4" /></span>
                  <span className="mt-3 block text-xs font-medium text-slate-300">{label}</span>
                  {index < 2 && <span className="setup-step-line" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="add-repo-form-card rounded-3xl p-5 sm:p-7 lg:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Connect a repository</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">Paste a public GitHub repository URL to get started.</p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-300">
              <Github className="h-[18px] w-[18px]" />
            </span>
          </div>

          <form onSubmit={submit}>
            {error && <div className="mb-4"><ErrorState message={error} /></div>}
            <label className="settings-label block" htmlFor="repository-url">GitHub repository URL</label>
            <div className="repo-url-input mt-2 flex items-center rounded-xl px-3">
              <Github className="h-[17px] w-[17px] shrink-0 text-slate-500" aria-hidden="true" />
              <input
                id="repository-url"
                className="min-w-0 w-full bg-transparent px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600"
                type="url"
                placeholder="https://github.com/owner/repository"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                required
              />
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
              <LockKeyhole className="h-3.5 w-3.5 text-teal-300/80" />
              Public repositories only
            </div>

            <button type="submit" disabled={busy} className="primary-button mt-6 w-full py-3 disabled:cursor-not-allowed disabled:opacity-50">
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {busy ? "Connecting and indexing..." : "Connect repository"}
              {!busy && <ArrowUpRight className="ml-auto h-4 w-4" />}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.06] pt-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">What happens next</p>
            <ul className="space-y-2.5">
              {["We fetch the repository metadata", "Your files are indexed for AI search", "Chat and analysis tools become ready"].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-xs text-slate-400">
                  <Check className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
