import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Activity, AlertTriangle, Lock, User as UserIcon, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const DEMO_ACCOUNTS = [
  { label: "Admin", username: "admin", pass: "Admin@123", role: "Admin" },
  { label: "Manager", username: "manager", pass: "Manager@123", role: "Manager" },
  { label: "Engineer", username: "engineer", pass: "Engineer@123", role: "Engineer" },
  { label: "Supervisor", username: "supervisor", pass: "Supervisor@123", role: "Supervisor" },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/dashboard", { replace: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Invalid credentials. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.18),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.12),_transparent_50%)]" />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 backdrop-blur-xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              PDEWS Industrial AI
            </h1>
            <p className="text-xs text-slate-400">
              Production Disruption Early Warning System
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Username
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-800/70 pl-9 pr-3 py-2 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none"
                placeholder="Enter username"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-800/70 pl-9 pr-3 py-2 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none"
                placeholder="Enter password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            {loading ? "Authenticating..." : "Sign In to Plant Console"}
          </button>
          <div className="text-center text-xs text-slate-400 pt-1">
            New operator?{" "}
            <Link to="/register" className="text-blue-400 hover:underline font-medium">
              Register New User
            </Link>
          </div>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Quick Role-Based Demo Accounts:</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                disabled={loading}
                onClick={async () => {
                  setUsername(acc.username);
                  setPassword(acc.pass);
                  setError("");
                  setLoading(true);
                  try {
                    await login(acc.username, acc.pass);
                    navigate("/dashboard", { replace: true });
                  } catch {
                    setError("Demo login failed. Please try again.");
                  } finally {
                    setLoading(false);
                  }
                }}
                className="rounded-lg border border-slate-700/80 bg-slate-800/50 hover:bg-slate-800 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer"
              >
                <div className="font-medium text-slate-200">{acc.label}</div>
                <div className="text-[11px] text-slate-400">{acc.username}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
