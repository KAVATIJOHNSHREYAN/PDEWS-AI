import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface ProductionOrder {
  id: number;
  order_code: string;
  machine_id: number;
  product_name: string;
  shift: string;
  target_units: number;
  actual_units: number;
  efficiency_pct: number;
  status: string;
}

export function ProductionPage() {
  const [shift, setShift] = useState("All");
  const [status, setStatus] = useState("All");
  const [handoverNote, setHandoverNote] = useState("");
  const [handovers, setHandovers] = useState<{ shift: string; note: string; time: string }[]>([
    { shift: "Morning", note: "Line-A CNC calibration completed; all targets on track.", time: "06:00 IST" },
  ]);

  const { data: orders = [] } = useQuery<ProductionOrder[]>({
    queryKey: ["production", shift, status],
    queryFn: async () =>
      (await api.get("/production", { params: { shift, status } })).data,
  });

  const chartData = orders.slice(0, 12).map((o) => ({
    code: o.order_code,
    target: o.target_units,
    actual: o.actual_units,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Production Monitoring</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track production orders, shift efficiency, and target vs actual output
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {["All", "Morning", "Afternoon", "Night"].map((s) => (
              <option key={s} value={s}>{s} Shift</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {["All", "Completed", "In Progress", "Delayed", "Halted"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <h2 className="text-sm font-semibold mb-4">Recent Orders: Target vs Actual Output</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
              <XAxis dataKey="code" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "8px", color: "#f8fafc" }} />
              <Bar dataKey="target" name="Target" fill="#64748b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" name="Actual" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Shift</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Actual</th>
                <th className="py-3 px-4">Efficiency</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{o.order_code}</td>
                  <td className="py-3 px-4 font-medium">{o.product_name}</td>
                  <td className="py-3 px-4 text-xs">{o.shift}</td>
                  <td className="py-3 px-4">{o.target_units}</td>
                  <td className="py-3 px-4">{o.actual_units}</td>
                  <td className="py-3 px-4 font-semibold">{o.efficiency_pct}%</td>
                  <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Shift Handover Digital Logbook */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-semibold">Shift Handover Digital Logbook</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={handoverNote}
            onChange={(e) => setHandoverNote(e.target.value)}
            placeholder="Log shift handover note for incoming supervisor..."
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (!handoverNote.trim()) return;
              setHandovers((prev) => [
                {
                  shift: shift === "All" ? "Current" : shift,
                  note: handoverNote.trim(),
                  time: new Date().toLocaleTimeString(),
                },
                ...prev,
              ]);
              setHandoverNote("");
            }}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
          >
            Log Handover
          </button>
        </div>
        <div className="space-y-2">
          {handovers.map((h, i) => (
            <div key={i} className="text-xs rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5 flex justify-between">
              <span><strong>[{h.shift}]</strong> {h.note}</span>
              <span className="text-slate-400">{h.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
