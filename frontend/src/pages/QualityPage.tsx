import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface QualityItem {
  id: number;
  inspection_code: string;
  machine_id: number;
  sample_size: number;
  defects_found: number;
  scrap_rate: number;
  quality_score: number;
  result: string;
  inspected_at: string;
}

export function QualityPage() {
  const [resultFilter, setResultFilter] = useState("All");

  const { data: items = [] } = useQuery<QualityItem[]>({
    queryKey: ["quality", resultFilter],
    queryFn: async () =>
      (await api.get("/quality", { params: { result: resultFilter } })).data,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quality Control & Inspections</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Defect tracking, scrap rates, and automated quality scores
          </p>
        </div>
        <select
          value={resultFilter}
          onChange={(e) => setResultFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        >
          {["All", "Pass", "Warning", "Fail"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Inspection ID</th>
                <th className="py-3 px-4">Sample Size</th>
                <th className="py-3 px-4">Defects</th>
                <th className="py-3 px-4">Scrap Rate</th>
                <th className="py-3 px-4">Quality Score</th>
                <th className="py-3 px-4">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{q.inspection_code}</td>
                  <td className="py-3 px-4">{q.sample_size}</td>
                  <td className="py-3 px-4">{q.defects_found}</td>
                  <td className="py-3 px-4">{q.scrap_rate}%</td>
                  <td className="py-3 px-4 font-semibold">{q.quality_score}%</td>
                  <td className="py-3 px-4"><StatusBadge status={q.result} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
