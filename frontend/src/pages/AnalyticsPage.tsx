import { useQuery } from "@tanstack/react-query";
import { BarChart3, Leaf, TrendingUp, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../lib/api";
import { KpiCard } from "../components/ui/KpiCard";

const MONTHLY_TREND = [
  { month: "Jul", oee: 84.2, co2: 42.1, revenueCr: 11.4 },
  { month: "Aug", oee: 86.0, co2: 40.5, revenueCr: 12.1 },
  { month: "Sep", oee: 85.4, co2: 39.8, revenueCr: 11.9 },
  { month: "Oct", oee: 88.7, co2: 37.2, revenueCr: 13.0 },
  { month: "Nov", oee: 90.1, co2: 35.6, revenueCr: 13.8 },
  { month: "Dec", oee: 91.8, co2: 33.9, revenueCr: 14.6 },
];

export function AnalyticsPage() {
  const { data } = useQuery({
    queryKey: ["exec-analytics-summary"],
    queryFn: async () => (await api.get("/dashboard/summary")).data,
  });

  const eff = data?.kpis?.avg_efficiency_pct || 89.5;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-blue-500" />
          <span>Executive Analytics & Sustainability</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          OEE, MTBF, MTTR, CO₂ emissions, energy optimization, and monthly revenue impact
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard title="Plant OEE" value={`${eff}%`} subtitle="Target: 85.0%" icon={<TrendingUp className="h-5 w-5" />} accent="blue" />
        <KpiCard title="MTBF / MTTR" value="184h / 1.8h" subtitle="Mean Time Between Failures" icon={<BarChart3 className="h-5 w-5" />} accent="emerald" />
        <KpiCard title="CO₂ Emissions" value="33.9 t" subtitle="-19.5% vs July baseline" icon={<Leaf className="h-5 w-5" />} accent="emerald" />
        <KpiCard title="Energy Efficiency" value="412 MWh" subtitle="₹14.6 Cr Monthly Output" icon={<Zap className="h-5 w-5" />} accent="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <h2 className="text-sm font-semibold mb-4">OEE & Revenue Impact Trend (₹ Cr)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#f8fafc" }} />
                <Area type="monotone" dataKey="oee" name="OEE (%)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
          <h2 className="text-sm font-semibold mb-4">CO₂ Emission Reduction (Tonnes)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#f8fafc" }} />
                <Bar dataKey="co2" name="CO₂ (Tonnes)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
