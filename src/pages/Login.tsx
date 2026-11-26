import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrainCircuit } from "lucide-react";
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
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-800 bg-panel p-8">
        <BrainCircuit className="mb-5 h-9 w-9 text-cyan-400" />
        <h1 className="text-2xl font-semibold">Sign in to RepoMind</h1>
        {error && <div className="mt-5"><ErrorState message={error} /></div>}
        <label className="mt-6 block text-sm text-slate-300">Email<input className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="mt-4 block text-sm text-slate-300">Password<input className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button className="mt-6 w-full rounded-lg bg-cyan-500 px-4 py-2.5 font-medium text-cyan-950 hover:bg-cyan-400">Sign in</button>
        <p className="mt-5 text-center text-sm text-slate-400">No account? <Link className="text-cyan-400" to="/register">Create one</Link></p>
      </form>
    </main>
  );
}
