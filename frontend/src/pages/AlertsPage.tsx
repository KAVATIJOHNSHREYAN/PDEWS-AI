import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface AlertItem {
  id: number;
  alert_code: string;
  title: string;
  message: string;
  severity: string;
  category: string;
  status: string;
  created_at: string;
}

export function AlertsPage() {
  const qc = useQueryClient();
  const [severity, setSeverity] = useState("All");

  const { data: alerts = [] } = useQuery<AlertItem[]>({
    queryKey: ["alerts", severity],
    queryFn: async () =>
      (await api.get("/alerts", { params: { severity } })).data,
  });

  const ackMutation = useMutation({
    mutationFn: (id: number) => api.put(`/alerts/${id}/acknowledge`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });

  const resolveMutation = useMutation({
    mutationFn: (id: number) => api.put(`/alerts/${id}/resolve`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["alerts"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Early Warning Alert Center</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time critical, warning, and AI-generated disruption alerts
          </p>
        </div>
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          {["All", "Critical", "Warning", "Success", "Info"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {alerts.map((a) => (
          <div
            key={a.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs text-slate-500">{a.alert_code}</span>
                <StatusBadge status={a.severity} />
                <StatusBadge status={a.status} />
                <span className="text-xs text-slate-400">· {a.category}</span>
              </div>
              <div className="font-semibold text-sm">{a.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{a.message}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {a.status === "Active" && (
                <button
                  onClick={() => ackMutation.mutate(a.id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium cursor-pointer"
                >
                  Acknowledge
                </button>
              )}
              {a.status !== "Resolved" && (
                <button
                  onClick={() => resolveMutation.mutate(a.id)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium cursor-pointer"
                >
                  Resolve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
