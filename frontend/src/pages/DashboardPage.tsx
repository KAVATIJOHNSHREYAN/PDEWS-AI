import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Factory,
  Boxes,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { KpiCard } from "../components/ui/KpiCard";
import { StatusBadge } from "../components/ui/StatusBadge";

const PIE_COLORS = ["#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#64748b"];

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role || "Supervisor";
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: async () => (await api.get("/dashboard/summary")).data,
    refetchInterval: 15000,
  });

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const { kpis, shift_production, machine_status_breakdown, recent_alerts } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {role} Operations Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {role === "Admin" && "Full plant governance, system-wide telemetry, and AI disruption control"}
            {role === "Manager" && "Executive production targets, inventory shortages, and operational reporting"}
            {role === "Engineer" && "Machine health diagnostics, predictive AI models, and maintenance execution"}
            {role === "Supervisor" && "Floor shift output, quality inspections, and active line alerts"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(role === "Admin" || role === "Engineer") && (
            <button
              onClick={() => navigate("/predictions")}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Run AI Prediction
            </button>
          )}
          {(role === "Admin" || role === "Manager") && (
            <button
              onClick={() => navigate("/reports")}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Generate Report
            </button>
          )}
          {role === "Supervisor" && (
            <button
              onClick={() => navigate("/production")}
              className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Shift Production
            </button>
          )}
          <button
            onClick={() => navigate("/alerts")}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            View Alerts ({kpis.active_alerts})
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Avg Machine Health"
          value={`${kpis.avg_health_score}%`}
          subtitle={`${kpis.running_machines}/${kpis.total_machines} machines running`}
          icon={<Cpu className="h-5 w-5" />}
          accent="emerald"
        />
        <KpiCard
          title="Production Efficiency"
          value={`${kpis.avg_efficiency_pct}%`}
          subtitle={`${kpis.total_production_units.toLocaleString()} / ${kpis.target_production_units.toLocaleString()} units`}
          icon={<Factory className="h-5 w-5" />}
          accent="blue"
        />
        <KpiCard
          title="Active Critical Alerts"
          value={kpis.critical_alerts}
          subtitle={`${kpis.active_alerts} total active alerts`}
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="red"
        />
        <KpiCard
          title="AI High-Risk Machines"
          value={kpis.high_risk_predictions}
          subtitle={`Quality Score: ${kpis.avg_quality_score}%`}
          icon={<BrainCircuit className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          title="Upcoming Maintenance"
          value={kpis.upcoming_maintenance}
          subtitle="Scheduled & overdue tasks"
          icon={<Wrench className="h-5 w-5" />}
          accent="purple"
        />
        <KpiCard
          title="Inventory Shortages"
          value={kpis.low_stock_items}
          subtitle="Low stock & critical materials"
          icon={<Boxes className="h-5 w-5" />}
          accent="amber"
        />
        <KpiCard
          title="Quality Score"
          value={`${kpis.avg_quality_score}%`}
          subtitle="Across recent inspections"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-500" />
            <span>Production Output vs Target by Shift</span>
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shift_production}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="shift" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="target" name="Target Units" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual Units" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <h2 className="text-sm font-semibold mb-4">Machine Health Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={machine_status_breakdown}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {machine_status_breakdown.map((_: unknown, idx: number) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Recent Early Warning Alerts</h2>
          <button
            onClick={() => navigate("/alerts")}
            className="text-xs text-blue-500 hover:underline cursor-pointer"
          >
            View all
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Code</th>
                <th className="py-2.5 pr-4">Title</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Severity</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {recent_alerts.map((a: { id: number; alert_code: string; title: string; category: string; severity: string; status: string }) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs">{a.alert_code}</td>
                  <td className="py-2.5 pr-4 font-medium">{a.title}</td>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">{a.category}</td>
                  <td className="py-2.5 pr-4"><StatusBadge status={a.severity} /></td>
                  <td className="py-2.5"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
