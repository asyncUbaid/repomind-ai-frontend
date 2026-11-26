import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Network } from "lucide-react";
import { ErrorState, LoadingState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { getRepositoryStructure } from "../services/repositories";

export function RepositoryStructure() {
  const { id } = useParams();
  const [structure, setStructure] = useState<any>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getRepositoryStructure(Number(id))
      .then(setStructure)
      .catch((err) => setError(err.response?.data?.detail || "Could not load structure"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto max-w-5xl p-6 md:p-10">
      <BackLink to={`/repositories/${id}`} label="Back to repository" />
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {!loading && !error && structure && <>
      <h1 className="text-3xl font-semibold"><Network className="mr-3 inline h-8 w-8 text-emerald-400" />Repository structure</h1>
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-panel p-5"><h2 className="font-medium">Languages</h2><div className="mt-4 flex flex-wrap gap-2">{Object.entries(structure.languages || {}).map(([language, count]) => <span key={language} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">{language}: {String(count)}</span>)}</div></div>
        <div className="rounded-xl border border-slate-800 bg-panel p-5"><h2 className="font-medium">Important files</h2><div className="mt-4 space-y-2">{structure.important_files?.map((file: string) => <p key={file} className="text-sm text-cyan-300">{file}</p>)}</div></div>
      </section>
      <section className="mt-6 rounded-xl border border-slate-800 bg-panel p-5">
        <h2 className="font-medium">Indexed tree</h2>
        <pre className="mt-4 max-h-[500px] overflow-auto text-xs text-slate-400">{JSON.stringify(structure.structure, null, 2)}</pre>
      </section>
      </>}
    </div>
  );
}
