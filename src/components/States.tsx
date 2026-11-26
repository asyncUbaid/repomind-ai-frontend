export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return <div className="rounded-xl border border-slate-800 bg-panel p-6 text-sm text-slate-400">{label}</div>;
}

export function ErrorState({ message }: { message: string }) {
  return <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-4 text-sm text-red-300">{message}</div>;
}
