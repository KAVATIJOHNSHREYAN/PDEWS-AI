import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface InventoryItem {
  id: number;
  material_code: string;
  name: string;
  category: string;
  current_stock: number;
  min_threshold: number;
  unit: string;
  unit_cost: number;
  status: string;
}

export function InventoryPage() {
  const [statusFilter, setStatusFilter] = useState("All");

  const { data: items = [] } = useQuery<InventoryItem[]>({
    queryKey: ["inventory", statusFilter],
    queryFn: async () =>
      (await api.get("/inventory", { params: { status: statusFilter } })).data,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory & Suppliers</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Raw materials, spare parts stock levels, and shortage early warnings
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          {["All", "Adequate", "Low Stock", "Critical Shortage"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Material</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Min Threshold</th>
                <th className="py-3 px-4">Unit Cost</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{item.material_code}</td>
                  <td className="py-3 px-4 font-medium">{item.name}</td>
                  <td className="py-3 px-4 text-xs">{item.category}</td>
                  <td className="py-3 px-4 font-semibold">{item.current_stock} {item.unit}</td>
                  <td className="py-3 px-4 text-slate-500">{item.min_threshold} {item.unit}</td>
                  <td className="py-3 px-4">₹{item.unit_cost.toFixed(2)}</td>
                  <td className="py-3 px-4"><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
