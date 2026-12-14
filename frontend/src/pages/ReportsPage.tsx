import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FilePlus2 } from "lucide-react";
import api from "../lib/api";

interface ReportItem {
  id: number;
  report_code: string;
  title: string;
  report_type: string;
  total_production: number;
  avg_efficiency: number;
  avg_health_score: number;
  critical_alerts_count: number;
  created_at: string;
}

export function ReportsPage() {
  const qc = useQueryClient();
  const [reportType, setReportType] = useState("Daily");

  const { data: reports = [] } = useQuery<ReportItem[]>({
    queryKey: ["reports"],
    queryFn: async () => (await api.get("/reports")).data,
  });

  const genMutation = useMutation({
    mutationFn: () =>
      api.post("/reports", {
        title: `${reportType} Plant Disruption & OEE Report`,
        report_type: reportType,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reports"] }),
  });

  const downloadFile = async (url: string, filename: string) => {
    const res = await api.get(url, { responseType: "blob" });
    const href = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics & Reports</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Generate Daily, Weekly, and Monthly operational reports with CSV & PDF export
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
          <button
            onClick={() => genMutation.mutate()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
          <button
            onClick={() => downloadFile("/reports/export/csv", "pdews_reports.csv")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Production</th>
                <th className="py-3 px-4">Efficiency</th>
                <th className="py-3 px-4">Health</th>
                <th className="py-3 px-4">Export</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {reports.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{r.report_code}</td>
                  <td className="py-3 px-4 font-medium">{r.title}</td>
                  <td className="py-3 px-4 text-xs">{r.report_type}</td>
                  <td className="py-3 px-4">{r.total_production.toLocaleString()}</td>
                  <td className="py-3 px-4">{r.avg_efficiency}%</td>
                  <td className="py-3 px-4">{r.avg_health_score}%</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => downloadFile(`/reports/${r.id}/export/pdf`, `${r.report_code}.pdf`)}
                      className="text-xs text-blue-500 hover:underline cursor-pointer"
                    >
                      Download PDF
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
