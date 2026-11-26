import { FormEvent, useState } from "react";
import { useParams } from "react-router-dom";
import { Target } from "lucide-react";
import { ErrorState, LoadingState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { analyzeImpact } from "../services/analysis";
import type { FeatureImpactReport } from "../types";

export function FeatureImpact() {
  const { id } = useParams();
  const [feature, setFeature] = useState("");
  const [report, setReport] = useState<FeatureImpactReport>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!id) return;
    setBusy(true); setError("");
    try { setReport(await analyzeImpact(Number(id), feature)); }
    catch (err: any) { setError(err.response?.data?.detail || "Could not generate impact analysis"); }
    finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-6xl p-6 md:p-10">
      <BackLink to={`/repositories/${id}`} label="Back to repository" />
      <h1 className="text-3xl font-semibold"><Target className="mr-3 inline h-8 w-8 text-violet-400" />Feature Impact Analysis</h1>
      <form onSubmit={submit} className="mt-6 rounded-xl border border-slate-800 bg-panel p-5">
        {error && <div className="mb-4"><ErrorState message={error} /></div>}
        <textarea className="min-h-28 w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 outline-none focus:border-violet-500" placeholder="Describe the feature you want to implement..." value={feature} onChange={(e) => setFeature(e.target.value)} required />
        <button disabled={busy} className="mt-4 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">{busy ? "Analyzing repository..." : "Generate impact report"}</button>
      </form>
      {busy && <div className="mt-6"><LoadingState label="Retrieving code evidence and generating report..." /></div>}
      {report && (
        <div className="mt-8 space-y-6">
          <section className="rounded-xl border border-slate-800 bg-panel p-6"><p className="text-sm text-violet-300">Summary</p><p className="mt-2 text-slate-200">{report.summary}</p></section>
          <section>
            <h2 className="mb-3 text-lg font-semibold">Affected files</h2>
            {report.affected_files.length === 0 ? <p className="text-sm text-slate-500">No affected files could be established from retrieved evidence.</p> : (
              <div className="grid gap-3">
                {report.affected_files.map((file, index) => (
                  <article key={index} className="rounded-xl border border-slate-800 bg-panel p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium text-cyan-300">{file.file_path}</h3><span className="rounded-full bg-slate-800 px-2 py-1 text-xs">{file.impact_level} · {file.impact_basis}</span></div>
                    <p className="mt-3 text-sm text-slate-300">{file.reason}</p>
                    <ul className="mt-3 list-disc pl-5 text-sm text-slate-400">{file.recommended_changes.map((change, i) => <li key={i}>{change}</li>)}</ul>
                    {file.evidence.length > 0 && <p className="mt-3 text-xs text-slate-500">{file.evidence.map(e => `${e.start_line}-${e.end_line}`).join(", ")}</p>}
                  </article>
                ))}
              </div>
            )}
          </section>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Implementation steps", report.implementation_steps],
              ["Risks", report.risks],
              ["Assumptions", report.assumptions],
            ].map(([title, items]) => (
              <section key={String(title)} className="rounded-xl border border-slate-800 bg-panel p-5"><h2 className="font-medium">{title}</h2><ul className="mt-3 list-disc pl-5 text-sm text-slate-400">{(items as string[]).map((item, i) => <li className="mt-2" key={i}>{item}</li>)}</ul></section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
