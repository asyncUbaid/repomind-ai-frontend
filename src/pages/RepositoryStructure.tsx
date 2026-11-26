import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Braces, ChevronRight, Code2, FileCode2, FileText, Folder, FolderOpen, FolderTree, Network } from "lucide-react";
import { ErrorState, LoadingState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { getRepositoryStructure } from "../services/repositories";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getTreeStats(value: unknown): { files: number; folders: number } {
  if (Array.isArray(value)) {
    return { files: value.filter((item) => typeof item === "string").length, folders: 0 };
  }
  if (!isRecord(value)) return { files: 0, folders: 0 };

  const files = Array.isArray(value._files) ? value._files.filter((item) => typeof item === "string").length : 0;
  return Object.entries(value).reduce(
    (stats, [name, child]) => {
      if (name === "_files" || (!isRecord(child) && !Array.isArray(child))) return stats;
      const childStats = getTreeStats(child);
      return {
        files: stats.files + childStats.files,
        folders: stats.folders + childStats.folders + 1,
      };
    },
    { files, folders: 0 },
  );
}

function TreeEntry({ name, value, depth = 0 }: { name: string; value: unknown; depth?: number }) {
  const isFolder = isRecord(value) || Array.isArray(value);
  const files = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : isRecord(value) && Array.isArray(value._files)
      ? value._files.filter((item): item is string => typeof item === "string")
      : [];
  const directories = isRecord(value)
    ? Object.entries(value).filter(([childName, child]) => childName !== "_files" && (isRecord(child) || Array.isArray(child)))
    : [];
  const hasChildren = directories.length > 0 || files.length > 0;
  const [open, setOpen] = useState(depth === 0);
  const itemCount = directories.length + files.length;

  if (!isFolder) {
    const extension = name.split(".").pop()?.toLowerCase();
    const Icon = ["ts", "tsx", "js", "jsx", "py", "go", "rs", "java", "css", "html"].includes(extension || "")
      ? FileCode2
      : FileText;
    return (
      <div className="tree-file-row">
        <Icon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span className="min-w-0 break-all font-mono text-xs text-slate-400">{name}</span>
      </div>
    );
  }

  return (
    <div className="tree-node">
      <button
        type="button"
        className="tree-folder-row"
        onClick={() => hasChildren && setOpen((current) => !current)}
        aria-expanded={hasChildren ? open : undefined}
        disabled={!hasChildren}
      >
        <ChevronRight className="tree-chevron h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
        {open ? <FolderOpen className="h-4 w-4 shrink-0 text-emerald-300" /> : <Folder className="h-4 w-4 shrink-0 text-emerald-300/80" />}
        <span className="min-w-0 break-all text-sm font-medium text-slate-200">{name}</span>
        <span className="tree-item-count">{itemCount} {itemCount === 1 ? "item" : "items"}</span>
      </button>
      {open && hasChildren && (
        <div className="tree-children" role="group">
          {directories.map(([childName, childValue]) => (
            <TreeEntry key={childName} name={childName} value={childValue} depth={depth + 1} />
          ))}
          {files.map((file, index) => (
            <TreeEntry key={`${file}-${index}`} name={file} value={null} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function RepositoryStructure() {
  const { id } = useParams();
  const [structure, setStructure] = useState<any>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError("");
    getRepositoryStructure(Number(id))
      .then((result) => {
        if (active) setStructure(result);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.detail || "Could not load structure");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id]);

  const languages = Object.entries(structure?.languages || {}).sort((left, right) => Number(right[1]) - Number(left[1]));
  const totalFiles = languages.reduce((total, [, count]) => total + Number(count || 0), 0);
  const importantFiles: string[] = structure?.important_files || [];
  const treeData: unknown = structure?.structure;
  const treeStats = getTreeStats(treeData);

  return (
    <div className="page-wrap mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 md:px-10 md:py-10">
      <BackLink to={`/repositories/${id}`} label="Back to repository" />
      <header className="mb-7">
        <p className="eyebrow">AI WORKSPACE / CODEBASE MAP</p>
        <div className="mt-2 flex items-center gap-3">
          <span className="structure-title-icon"><Network className="h-5 w-5" /></span>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Repository structure</h1>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">A quick map of the languages, key files, and directory layout found in your indexed codebase.</p>
      </header>

      {loading && <LoadingState label="Mapping repository structure..." />}
      {error && <ErrorState message={error} />}

      {!loading && !error && structure && (
        <>
          <section className="mb-5 grid gap-3 sm:grid-cols-3">
            <div className="structure-stat-card">
              <span className="repo-stat-icon text-emerald-200"><Code2 className="h-[17px] w-[17px]" /></span>
              <p className="mt-4 text-xs text-slate-500">Languages detected</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">{languages.length}</p>
            </div>
            <div className="structure-stat-card">
              <span className="repo-stat-icon text-teal-200"><FileCode2 className="h-[17px] w-[17px]" /></span>
              <p className="mt-4 text-xs text-slate-500">Files classified</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">{totalFiles.toLocaleString()}</p>
            </div>
            <div className="structure-stat-card">
              <span className="repo-stat-icon text-sky-200"><FolderTree className="h-[17px] w-[17px]" /></span>
              <p className="mt-4 text-xs text-slate-500">Important files</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">{importantFiles.length}</p>
            </div>
          </section>

          <section className="mb-5 grid gap-4 lg:grid-cols-2">
            <div className="structure-panel rounded-2xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">LANGUAGE BREAKDOWN</p>
                  <h2 className="mt-1 font-semibold text-slate-100">Languages</h2>
                </div>
                <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-slate-400">{languages.length} types</span>
              </div>
              {languages.length > 0 ? (
                <div className="space-y-4">
                  {languages.map(([language, count]) => {
                    const fileCount = Number(count || 0);
                    const percentage = totalFiles > 0 ? Math.max((fileCount / totalFiles) * 100, 2) : 0;
                    return (
                      <div key={language}>
                        <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                          <span className="font-medium text-slate-300">{language}</span>
                          <span className="text-slate-500">{fileCount} {fileCount === 1 ? "file" : "files"}</span>
                        </div>
                        <div className="language-track">
                          <div className="language-bar" style={{ width: `${percentage}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-6 text-sm text-slate-500">No language data is available for this repository.</p>
              )}
            </div>

            <div className="structure-panel rounded-2xl p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">QUICK ACCESS</p>
                  <h2 className="mt-1 font-semibold text-slate-100">Important files</h2>
                </div>
                <span className="structure-panel-icon"><FileCode2 className="h-4 w-4" /></span>
              </div>
              {importantFiles.length > 0 ? (
                <ul className="space-y-2">
                  {importantFiles.map((file, index) => (
                    <li key={`${file}-${index}`} className="important-file-row">
                      <FileCode2 className="h-4 w-4 shrink-0 text-teal-300/80" />
                      <span className="min-w-0 break-all font-mono text-xs text-slate-300">{file}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-sm text-slate-500">No important files were identified.</p>
              )}
            </div>
          </section>

          <section className="structure-tree-panel overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="structure-panel-icon"><FolderTree className="h-4 w-4" /></span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">Explore the codebase</h2>
                  <p className="mt-0.5 text-[11px] text-slate-500">{treeStats.files} files <span className="mx-1.5 text-slate-700">·</span> {treeStats.folders} folders <span className="mx-1.5 text-slate-700">·</span> Select a folder to expand</p>
                </div>
              </div>
              <span className="tree-format-badge"><Braces className="h-3.5 w-3.5" /> Interactive tree</span>
            </div>
            {isRecord(treeData) && Object.keys(treeData).length > 0 ? (
              <div className="repository-tree" key={id} role="tree" aria-label="Repository file tree">
                {Object.entries(treeData).map(([name, value]) => (
                  <TreeEntry key={name} name={name} value={value} />
                ))}
              </div>
            ) : (
              <p className="p-6 text-sm text-slate-500">No indexed file tree is available.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
