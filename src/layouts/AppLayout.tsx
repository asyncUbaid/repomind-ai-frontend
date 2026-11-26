import { BrainCircuit, GitBranch, LayoutDashboard, LogOut, Settings, Sparkles } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { logout } from "../services/auth";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/repositories/new", label: "Add repository", icon: GitBranch },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppLayout() {
  function signOut() {
    logout();
    window.location.href = "/login";
  }

  return (
    <div className="app-shell min-h-screen text-slate-100">
      <aside className="sidebar fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r px-4 py-6 md:flex">
        <NavLink to="/" className="mb-10 flex items-center gap-3 px-2">
          <span className="brand-mark"><BrainCircuit className="h-5 w-5" /></span>
          <span className="text-[15px] font-semibold tracking-tight">RepoMind<span className="text-teal-300">.ai</span></span>
        </NavLink>

        <p className="section-label px-3">Workspace</p>
        <nav className="mt-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
              }
            >
              <Icon className="h-[17px] w-[17px]" />
              {label}
              {label === "Add repository" && <span className="ml-auto text-lg leading-none text-slate-500">+</span>}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
          <div className="sidebar-note mb-4 rounded-2xl p-4">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-teal-300/10 text-teal-200">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="text-sm font-medium text-slate-200">Your code, understood.</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">Ask questions and uncover how your codebase fits together.</p>
          </div>
          <button className="sidebar-link w-full" onClick={signOut}>
            <LogOut className="h-[17px] w-[17px]" />
            Sign out
          </button>
          <p className="mt-5 px-3 text-[11px] text-slate-600">REPOmind AI <span className="mx-1">·</span> v1.0</p>
        </div>
      </aside>

      <div className="mobile-topbar md:hidden">
        <NavLink to="/" className="flex items-center gap-2.5">
          <span className="brand-mark h-8 w-8"><BrainCircuit className="h-4 w-4" /></span>
          <span className="text-sm font-semibold">RepoMind<span className="text-teal-300">.ai</span></span>
        </NavLink>
        <div className="flex items-center gap-1">
          <NavLink
            to="/settings"
            aria-label="Settings"
            className={({ isActive }) => `rounded-lg p-2 ${isActive ? "text-teal-200" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            <Settings className="h-4 w-4" />
          </NavLink>
          <button onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      <main className="min-w-0 w-full md:ml-64 md:w-[calc(100%-16rem)]">
        <Outlet />
      </main>
    </div>
  );
}
