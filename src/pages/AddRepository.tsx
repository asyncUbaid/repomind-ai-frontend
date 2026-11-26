import { FormEvent, useState } from "react";
import { Github, Plus } from "lucide-react";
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
    <div className="mx-auto max-w-3xl p-6 md:p-10">
      <BackLink to="/" label="Back to dashboard" />
      <h1 className="text-3xl font-semibold">Add repository</h1>
      <p className="mt-2 text-slate-400">Connect a public GitHub repository for indexing.</p>
      <form onSubmit={submit} className="mt-8 rounded-xl border border-slate-800 bg-panel p-6">
        {error && <div className="mb-5"><ErrorState message={error} /></div>}
        <label className="block text-sm text-slate-300">GitHub repository URL
          <div className="mt-2 flex rounded-lg border border-slate-700 bg-slate-950 focus-within:border-cyan-500">
            <Github className="ml-3 mt-3 h-5 w-5 text-slate-500" />
            <input className="w-full bg-transparent px-3 py-3 outline-none" placeholder="https://github.com/owner/repository" value={url} onChange={(e) => setUrl(e.target.value)} required />
          </div>
        </label>
        <button disabled={busy} className="mt-5 flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-cyan-950 disabled:opacity-50"><Plus className="h-4 w-4" />{busy ? "Connecting and indexing..." : "Connect repository"}</button>
      </form>
    </div>
  );
}
