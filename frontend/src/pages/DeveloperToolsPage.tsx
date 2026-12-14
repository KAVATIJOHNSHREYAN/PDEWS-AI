import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Code2, Cpu, Database, ExternalLink, RefreshCw, Server, Shield } from "lucide-react";
import api from "../lib/api";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: string;
  department: string;
  is_active: boolean;
}

export function DeveloperToolsPage() {
  const qc = useQueryClient();
  const { data: modelInfo } = useQuery({
    queryKey: ["dev-model-info"],
    queryFn: async () => (await api.get("/predictions/model-info")).data,
  });

  const { data: users = [] } = useQuery<AdminUser[]>({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get("/auth/users")).data,
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, role, is_active }: { id: number; role?: string; is_active?: boolean }) =>
      api.put(`/auth/users/${id}`, { role, is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const simMutation = useMutation({
    mutationFn: () => api.post("/machines/simulate-telemetry"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Code2 className="h-6 w-6 text-blue-500" />
          <span>Admin Developer Tools</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          System diagnostics, AI model telemetry, API documentation, and simulation controls (Admin Only)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Server className="h-4 w-4 text-emerald-500" />
            <span>FastAPI Backend & OpenAPI Docs</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Inspect live REST endpoints, JWT schemas, and test API calls directly in Swagger UI.
          </p>
          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
          >
            <span>Open Swagger UI</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Cpu className="h-4 w-4 text-purple-500" />
            <span>AI Model Diagnostics</span>
          </div>
          {modelInfo ? (
            <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
              <div><span className="font-semibold">Version:</span> {modelInfo.model_version}</div>
              <div><span className="font-semibold">Algorithm:</span> {modelInfo.algorithm}</div>
              <div><span className="font-semibold">Accuracy:</span> {(modelInfo.accuracy * 100).toFixed(1)}%</div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Loading model metadata...</div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <RefreshCw className="h-4 w-4 text-amber-500" />
            <span>Telemetry Simulator</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Trigger a live sensor telemetry tick across plant machines to test real-time health & alert thresholds.
          </p>
          <button
            onClick={() => simMutation.mutate()}
            disabled={simMutation.isPending}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${simMutation.isPending ? "animate-spin" : ""}`} />
            <span>{simMutation.isSuccess ? "Telemetry Simulated!" : "Run Telemetry Tick"}</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Database className="h-4 w-4 text-blue-500" />
            <span>SQLite & Andhra Pradesh Datasets</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            10 localized CSV datasets (1,000–1,200 rows each) seeded into <code className="font-mono">backend/pdews.db</code>.
          </p>
        </div>
      </div>

      {/* Admin User & Role Management */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Shield className="h-4 w-4 text-blue-500" />
          <span>User & Role Management</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Username</th>
                <th className="py-2.5 pr-4">Full Name</th>
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-semibold">{u.username}</td>
                  <td className="py-2.5 pr-4">{u.full_name}</td>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">{u.department}</td>
                  <td className="py-2.5 pr-4">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        updateUserMutation.mutate({ id: u.id, role: e.target.value })
                      }
                      className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs"
                    >
                      {["Admin", "Manager", "Engineer", "Supervisor"].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5">
                    <button
                      onClick={() =>
                        updateUserMutation.mutate({ id: u.id, is_active: !u.is_active })
                      }
                      className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                        u.is_active
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-red-500/15 text-red-500"
                      }`}
                    >
                      {u.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
