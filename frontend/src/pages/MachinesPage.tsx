import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Search, Thermometer, Gauge, Activity } from "lucide-react";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface Machine {
  id: number;
  machine_code: string;
  name: string;
  machine_type: string;
  line: string;
  location: string;
  temperature: number;
  pressure: number;
  vibration: number;
  runtime_hours: number;
  downtime_hours: number;
  status: string;
  health_score: number;
}

export function MachinesPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("health_score");
  const [sortDir, setSortDir] = useState("asc");

  const { data: machines = [], isLoading } = useQuery<Machine[]>({
    queryKey: ["machines", search, statusFilter, sortBy, sortDir],
    queryFn: async () =>
      (
        await api.get("/machines", {
          params: { search: search || undefined, status: statusFilter, sort_by: sortBy, sort_dir: sortDir },
        })
      ).data,
    refetchInterval: 10000,
  });

  const simMutation = useMutation({
    mutationFn: () => api.post("/machines/simulate-telemetry"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["machines"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Machine Health Monitoring</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live sensor telemetry, thermal/vibration thresholds, and health scores
          </p>
        </div>
        <button
          onClick={() => simMutation.mutate()}
          disabled={simMutation.isPending}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${simMutation.isPending ? "animate-spin" : ""}`} />
          <span>Refresh Live Telemetry</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by machine ID, name, or type..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          {["All", "Running", "Warning", "Critical", "Maintenance", "Offline"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => {
            const [b, d] = e.target.value.split(":");
            setSortBy(b);
            setSortDir(d);
          }}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="health_score:asc">Health Score (Lowest First)</option>
          <option value="health_score:desc">Health Score (Highest First)</option>
          <option value="temperature:desc">Temperature (Highest First)</option>
          <option value="vibration:desc">Vibration (Highest First)</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-sm text-slate-500">Loading machines...</div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Machine ID</th>
                  <th className="py-3 px-4">Name & Line</th>
                  <th className="py-3 px-4"><span className="inline-flex items-center gap-1"><Thermometer className="h-3.5 w-3.5" />Temp</span></th>
                  <th className="py-3 px-4"><span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5" />Pressure</span></th>
                  <th className="py-3 px-4"><span className="inline-flex items-center gap-1"><Activity className="h-3.5 w-3.5" />Vibration</span></th>
                  <th className="py-3 px-4">Runtime / Downtime</th>
                  <th className="py-3 px-4">Health</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {machines.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-xs font-semibold">{m.machine_code}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.line} · {m.location}</div>
                    </td>
                    <td className={`py-3 px-4 font-medium ${m.temperature > 85 ? "text-red-500" : ""}`}>
                      {m.temperature}°C
                    </td>
                    <td className="py-3 px-4">{m.pressure} PSI</td>
                    <td className={`py-3 px-4 font-medium ${m.vibration > 3.5 ? "text-amber-500" : ""}`}>
                      {m.vibration} mm/s
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {m.runtime_hours}h / <span className="text-red-400">{m.downtime_hours}h</span>
                    </td>
                    <td className="py-3 px-4 font-semibold">{m.health_score}%</td>
                    <td className="py-3 px-4"><StatusBadge status={m.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
