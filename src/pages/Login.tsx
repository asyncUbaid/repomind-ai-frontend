import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BrainCircuit, Sparkles } from "lucide-react";
import { login } from "../services/auth";
import { ErrorState } from "../components/States";

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Login failed");
    }
  }

  return (
    <main className="auth-layout flex min-h-screen items-center justify-center px-5 py-10 text-slate-100 sm:px-8">
      <div className="auth-glow" aria-hidden="true" />
      <form onSubmit={submit} className="auth-card relative z-10 w-full max-w-md rounded-3xl p-7 sm:p-9">
        <Link to="/" className="mb-9 inline-flex items-center gap-2.5">
          <span className="brand-mark"><BrainCircuit className="h-5 w-5" /></span>
          <span className="text-sm font-semibold tracking-tight">RepoMind<span className="text-teal-300">.ai</span></span>
        </Link>
        <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-teal-200/10 bg-teal-200/[0.05] px-3 py-1.5 text-[11px] font-medium text-teal-100">
          <Sparkles className="h-3.5 w-3.5" /> AI-powered code intelligence
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-400">Sign in to pick up where you left off.</p>
        {error && <div className="mt-5"><ErrorState message={error} /></div>}
        <label className="mt-7 block text-xs font-medium text-slate-300">Email address
          <input className="auth-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="mt-4 block text-xs font-medium text-slate-300">Password
          <input className="auth-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button className="primary-button mt-6 w-full py-3">Sign in <ArrowRight className="h-4 w-4" /></button>
        <p className="mt-6 text-center text-sm text-slate-500">New to RepoMind? <Link className="font-medium text-teal-200 hover:text-teal-100" to="/register">Create an account</Link></p>
      </form>
    </main>
  );
}
