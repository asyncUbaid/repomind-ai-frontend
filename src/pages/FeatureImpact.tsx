import { FormEvent, useState } from "react";
import { useParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, CheckCircle2, FileCode2, Lightbulb, ListChecks, LoaderCircle, Sparkles, Target } from "lucide-react";
import { ErrorState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { analyzeImpact } from "../services/analysis";
import type { FeatureImpactReport } from "../types";

const suggestions = [
  "Add role-based access control to the API",
  "Introduce a dark mode preference",
  "Add email notifications for new activity",
];

export function FeatureImpact() {
  const { id } = useParams();
  const [feature, setFeature] = useState("");
  const [report, setReport] = useState<FeatureImpactReport>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!id) return;
    setBusy(true);
    setError("");
    try {
      setReport(await analyzeImpact(Number(id), feature));
    } catch (err: any) {
      setError(err.response?.data?.detail || "Could not generate impact analysis");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-wrap mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 md:px-10 md:py-10">
      <BackLink to={`/repositories/${id}`} label="Back to repository" />
      <header className="mb-7">
        <p className="eyebrow">AI WORKSPACE / IMPACT ANALYSIS</p>
        <div className="mt-2 flex items-center gap-3">
          <span className="analysis-title-icon"><Target className="h-5 w-5" /></span>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Feature impact</h1>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Understand which parts of your codebase a new feature may touch before you start building.</p>
      </header>

      <section className="impact-prompt-card rounded-3xl p-5 sm:p-7">
        <div className="mb-5 flex items-start gap-3">
          <span className="settings-icon settings-icon-violet"><Sparkles className="h-[18px] w-[18px]" /></span>
          <div>
            <h2 className="font-semibold text-slate-100">What are you planning to build?</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Describe the feature in plain language. RepoMind will trace related files and suggest an implementation path.</p>
          </div>
        </div>
        <form onSubmit={submit}>
          {error && <div className="mb-4"><ErrorState message={error} /></div>}
          <label htmlFor="feature-request" className="sr-only">Feature request</label>
          <textarea
            id="feature-request"
            className="impact-textarea min-h-32 w-full resize-y rounded-2xl p-4 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-600"
            placeholder="For example: Add role-based access control so admins can manage members and permissions..."
            value={feature}
            onChange={(event) => setFeature(event.target.value)}
            required
          />
          {!feature && (
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-600">Need an idea?</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button key={suggestion} type="button" onClick={() => setFeature(suggestion)} className="impact-suggestion">
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">Analysis is based on indexed repository evidence.</p>
            <button type="submit" disabled={busy || !feature.trim()} className="primary-button disabled:cursor-not-allowed disabled:opacity-50">
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {busy ? "Analyzing codebase..." : "Generate impact report"}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </section>

      {busy && (
        <div role="status" aria-live="polite" className="impact-loading mt-5 flex items-center gap-3 rounded-2xl p-4">
          <LoaderCircle className="h-5 w-5 animate-spin text-violet-300" />
          <div>
            <p className="text-sm font-medium text-slate-200">Tracing your codebase</p>
            <p className="mt-0.5 text-xs text-slate-500">Retrieving code evidence and preparing an impact report...</p>
          </div>
        </div>
      )}

      {report && (
        <div className="mt-9 space-y-8">
          <section className="impact-summary-card rounded-3xl p-5 sm:p-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-violet-200">
              <Sparkles className="h-4 w-4" /> Analysis summary
            </div>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-200 sm:text-base">{report.summary}</p>
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">CODE AREAS</p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight">Potentially affected files</h2>
              </div>
              <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1 text-xs text-slate-400">
                {report.affected_files.length} {report.affected_files.length === 1 ? "file" : "files"}
              </span>
            </div>
            {report.affected_files.length === 0 ? (
              <div className="impact-empty rounded-2xl p-6 text-sm leading-6 text-slate-400">
                No affected files could be established from the retrieved evidence.
              </div>
            ) : (
              <div className="grid gap-3">
                {report.affected_files.map((file, index) => (
                  <article key={`${file.file_path}-${index}`} className="impact-file-card rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="impact-file-icon"><FileCode2 className="h-4 w-4" /></span>
                        <h3 className="break-all font-mono text-sm font-medium text-teal-100">{file.file_path}</h3>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span className={`impact-level impact-level-${file.impact_level}`}>{file.impact_level} impact</span>
                        <span className="impact-basis">{file.impact_basis.replace("_", " ")}</span>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-300">{file.reason}</p>
                    {file.recommended_changes.length > 0 && (
                      <div className="mt-4 border-t border-white/[0.06] pt-4">
                        <p className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-300"><CheckCircle2 className="h-3.5 w-3.5 text-teal-300" /> Recommended changes</p>
                        <ul className="space-y-2 pl-5 text-sm leading-6 text-slate-400">
                          {file.recommended_changes.map((change, changeIndex) => <li className="list-disc marker:text-teal-300/70" key={changeIndex}>{change}</li>)}
                        </ul>
                      </div>
                    )}
                    {file.evidence.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">Evidence</span>
                        {file.evidence.map((evidence, evidenceIndex) => (
                          <span key={evidenceIndex} className="evidence-chip">Lines {evidence.start_line}–{evidence.end_line}</span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-3 md:grid-cols-3">
            {[
              { title: "Implementation steps", items: report.implementation_steps, icon: ListChecks, className: "impact-steps" },
              { title: "Risks", items: report.risks, icon: AlertTriangle, className: "impact-risks" },
              { title: "Assumptions", items: report.assumptions, icon: Lightbulb, className: "impact-assumptions" },
            ].map(({ title, items, icon: Icon, className }) => (
              <section key={title} className={`impact-list-card rounded-2xl p-5 ${className}`}>
                <h2 className="flex items-center gap-2.5 font-medium text-slate-100">
                  <Icon className="h-4 w-4 text-slate-300" />{title}
                </h2>
                {items.length > 0 ? (
                  <ul className="mt-4 space-y-3">
                    {items.map((item, index) => (
                      <li key={index} className="flex gap-2.5 text-sm leading-6 text-slate-400">
                        <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-teal-300/80" />{item}
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-4 text-sm text-slate-600">None identified.</p>}
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
