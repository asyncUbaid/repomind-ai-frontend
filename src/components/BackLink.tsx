import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

interface BackLinkProps {
  to: string;
  label: string;
}

export function BackLink({ to, label }: BackLinkProps) {
  return (
    <Link
      to={to}
      className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm text-slate-400 transition hover:text-teal-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {label}
    </Link>
  );
}
