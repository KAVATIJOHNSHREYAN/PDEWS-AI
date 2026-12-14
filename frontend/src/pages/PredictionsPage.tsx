import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BrainCircuit, IndianRupee, Sparkles } from "lucide-react";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface Prediction {
  id: number;
  prediction_code: string;
  machine_id: number;
  failure_probability: number;
  risk_level: string;
  predicted_health_score: number;
  root_cause: string;
  recommendation: string;
  model_version: string;
}

export function PredictionsPage() {
  const qc = useQueryClient();
  const [machineId, setMachineId] = useState(1);
  const [temp, setTemp] = useState(92.0);
  const [pressure, setPressure] = useState(135.0);
  const [vibration, setVibration] = useState(4.8);
  const [hourlyLoss, setHourlyLoss] = useState(45000);
  const [downtimeHoursEst, setDowntimeHoursEst] = useState(12);
  const preventiveCost = Math.round(hourlyLoss * 0.25);
  const unplannedCost = hourlyLoss * downtimeHoursEst;
  const netSavings = Math.max(0, unplannedCost - preventiveCost);

  const { data: modelInfo } = useQuery({
    queryKey: ["ai-model-info"],
    queryFn: async () => (await api.get("/predictions/model-info")).data,
  });

  const { data: predictions = [] } = useQuery<Prediction[]>({
    queryKey: ["predictions"],
    queryFn: async () => (await api.get("/predictions")).data,
  });

  const runMutation = useMutation({
    mutationFn: () =>
      api.post("/predictions/run", {
        machine_id: machineId,
        temperature: temp,
        pressure,
        vibration,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["predictions"] }),
  });

  const dispatchMutation = useMutation({
    mutationFn: (p: Prediction) =>
      api.post("/maintenance", {
        ticket_code: `MNT-AI-${Date.now().toString().slice(-4)}`,
        machine_id: p.machine_id,
        technician_id: 1,
        maintenance_type: "Predictive",
        description: `Auto-dispatched from AI ${p.risk_level} risk: ${p.root_cause}`,
        scheduled_date: new Date().toISOString(),
        cost: 2500,
        status: "Scheduled",
        priority: p.risk_level === "Critical" ? "Critical" : "High",
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["maintenance"] }),
  });

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    runMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-blue-500" />
            <span>AI Predictive Maintenance Engine</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Scikit-Learn RandomForest & GradientBoosting · Model Accuracy:{" "}
            <span className="font-semibold text-emerald-500">
              {modelInfo ? `${(modelInfo.accuracy * 100).toFixed(1)}%` : "92.5%"}
            </span>
          </p>
        </div>
      </div>

      {/* Interactive Simulator */}
      <form
        onSubmit={handleRun}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-medium mb-1">Machine ID</label>
          <input
            type="number"
            min={1}
            max={100}
            value={machineId}
            onChange={(e) => setMachineId(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Temperature (°C)</label>
          <input
            type="number"
            step="0.1"
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Pressure (PSI)</label>
          <input
            type="number"
            step="0.1"
            value={pressure}
            onChange={(e) => setPressure(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Vibration (mm/s)</label>
          <input
            type="number"
            step="0.1"
            value={vibration}
            onChange={(e) => setVibration(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={runMutation.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white py-2 px-4 text-sm font-semibold transition-colors cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>{runMutation.isPending ? "Analyzing..." : "Predict Risk"}</span>
        </button>
      </form>

      {/* AI Cost-of-Downtime Estimator */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div>
          <div className="text-xs font-semibold flex items-center gap-1.5 text-emerald-500">
            <IndianRupee className="h-4 w-4" />
            <span>AI Cost-of-Downtime Estimator</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Compare unplanned downtime vs. early preventive action
          </p>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Line Loss / Hour (₹)</label>
          <input
            type="number"
            value={hourlyLoss}
            onChange={(e) => setHourlyLoss(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Est. Downtime (Hours)</label>
          <input
            type="number"
            value={downtimeHoursEst}
            onChange={(e) => setDowntimeHoursEst(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm"
          />
        </div>
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 text-right">
          <div className="text-[11px] text-emerald-400">Estimated Net Savings</div>
          <div className="text-lg font-bold text-emerald-500">
            ₹{netSavings.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {/* Predictions Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Machine</th>
                <th className="py-3 px-4">Failure Prob</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Root Cause</th>
                <th className="py-3 px-4">AI Recommendation</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {predictions.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs font-semibold">{p.prediction_code}</td>
                  <td className="py-3 px-4">MCH-{String(p.machine_id).padStart(4, "0")}</td>
                  <td className="py-3 px-4 font-semibold">{(p.failure_probability * 100).toFixed(1)}%</td>
                  <td className="py-3 px-4"><StatusBadge status={p.risk_level} /></td>
                  <td className="py-3 px-4 text-xs max-w-xs">{p.root_cause}</td>
                  <td className="py-3 px-4 text-xs max-w-xs text-slate-600 dark:text-slate-300">{p.recommendation}</td>
                  <td className="py-3 px-4">
                    {(p.risk_level === "High" || p.risk_level === "Critical") && (
                      <button
                        onClick={() => dispatchMutation.mutate(p)}
                        className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Auto-Dispatch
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
