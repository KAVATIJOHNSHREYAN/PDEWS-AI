import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface Worker {
  id: number;
  employee_id: string;
  full_name: string;
  role: string;
  shift: string;
  department: string;
  skill_level: string;
  availability_status: string;
  attendance_rate: number;
}

export function WorkforcePage() {
  const [shift, setShift] = useState("All");
  const [availability, setAvailability] = useState("All");

  const { data: workers = [] } = useQuery<Worker[]>({
    queryKey: ["workforce", shift, availability],
    queryFn: async () =>
      (await api.get("/workforce", { params: { shift, availability } })).data,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-500" />
            <span>Workforce & Shift Roster</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Operators, technicians, and reliability engineers across Morning, Afternoon, and Night shifts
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
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {["All", "Available", "On Shift", "On Leave"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Employee ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Role & Skill</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Shift</th>
                <th className="py-3 px-4">Attendance</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {workers.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{w.employee_id}</td>
                  <td className="py-3 px-4 font-medium">{w.full_name}</td>
                  <td className="py-3 px-4 text-xs">{w.role} · {w.skill_level}</td>
                  <td className="py-3 px-4 text-xs">{w.department}</td>
                  <td className="py-3 px-4 text-xs">{w.shift}</td>
                  <td className="py-3 px-4 font-semibold">{w.attendance_rate}%</td>
                  <td className="py-3 px-4"><StatusBadge status={w.availability_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
