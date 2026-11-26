import { BrainCircuit, GitBranch, LayoutDashboard, LogOut, MessageSquareText, Network } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { logout } from "../services/auth";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/repositories/new", label: "Add repository", icon: GitBranch },
];

export function AppLayout() {
  return (
    <div className="min-h-screen bg-ink text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-800 bg-[#0d1426] px-4 py-5 md:block">
        <div className="mb-8 flex items-center gap-3 px-3">
          <BrainCircuit className="h-7 w-7 text-cyan-400" />
          <span className="text-lg font-semibold">RepoMind AI</span>
        </div>
        <nav className="space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? "bg-cyan-400/10 text-cyan-300" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"}`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          className="absolute bottom-5 left-4 right-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800/60"
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </aside>
      <main className="min-w-0 w-full md:ml-64 md:w-[calc(100%-16rem)]">
        <Outlet />
      </main>
    </div>
  );
}
