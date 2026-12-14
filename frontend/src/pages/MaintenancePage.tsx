import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface MaintenanceItem {
  id: number;
  ticket_code: string;
  machine_id: number;
  maintenance_type: string;
  description: string;
  scheduled_date: string;
  cost: number;
  status: string;
  priority: string;
}

export function MaintenancePage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("All");

  const { data: items = [] } = useQuery<MaintenanceItem[]>({
    queryKey: ["maintenance", statusFilter],
    queryFn: async () =>
      (await api.get("/maintenance", { params: { status: statusFilter } })).data,
  });

  const completeMutation = useMutation({
    mutationFn: (id: number) => api.put(`/maintenance/${id}`, { status: "Completed" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["maintenance"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Maintenance & Technicians</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Preventive, corrective, and predictive maintenance schedules and costs
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          {["All", "Scheduled", "In Progress", "Completed", "Overdue"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Scheduled</th>
                <th className="py-3 px-4">Cost</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{m.ticket_code}</td>
                  <td className="py-3 px-4 text-xs">{m.maintenance_type}</td>
                  <td className="py-3 px-4 max-w-xs truncate">{m.description}</td>
                  <td className="py-3 px-4 text-xs">{new Date(m.scheduled_date).toLocaleDateString()}</td>
                  <td className="py-3 px-4 font-medium">₹{m.cost.toFixed(2)}</td>
                  <td className="py-3 px-4"><StatusBadge status={m.priority} /></td>
                  <td className="py-3 px-4"><StatusBadge status={m.status} /></td>
                  <td className="py-3 px-4">
                    {m.status !== "Completed" && (
                      <button
                        onClick={() => completeMutation.mutate(m.id)}
                        className="text-xs text-blue-500 hover:underline cursor-pointer"
                      >
                        Mark Complete
                      </button>
                    )}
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
