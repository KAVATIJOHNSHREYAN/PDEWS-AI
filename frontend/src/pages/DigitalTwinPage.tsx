import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, AlertOctagon, Cpu, Flame, Power, Zap } from "lucide-react";
import api from "../lib/api";

interface Machine {
  id: number;
  machine_code: string;
  name: string;
  status: string;
  health_score: number;
  temperature: number;
  vibration: number;
}

export function DigitalTwinPage() {
  const [emergencyStop, setEmergencyStop] = useState(false);

  const { data: machines = [] } = useQuery<Machine[]>({
    queryKey: ["digital-twin-machines"],
    queryFn: async () => (await api.get("/machines", { params: { limit: 12 } })).data,
    refetchInterval: 8000,
  });

  const displayMachines = machines.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Cpu className="h-6 w-6 text-cyan-400" />
            <span>Digital Twin Factory Floor</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live synchronized factory simulation · Conveyors, robotic cells, thermal zones & energy flow
          </p>
        </div>
        <button
          onClick={() => setEmergencyStop((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            emergencyStop
              ? "bg-emerald-600 hover:bg-emerald-500 text-white"
              : "bg-red-600 hover:bg-red-500 text-white"
          }`}
        >
          <Power className="h-4 w-4" />
          <span>{emergencyStop ? "Resume Factory Line" : "Emergency Shutdown"}</span>
        </button>
      </div>

      {/* Live Factory SVG Simulation */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#050b18] p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-4 text-xs font-mono">
          <span className="text-cyan-400 flex items-center gap-2">
            <Activity className={`h-4 w-4 ${emergencyStop ? "text-red-500" : "animate-pulse"}`} />
            {emergencyStop ? "LINE HALTED · EMERGENCY STOP ACTIVE" : "DIGITAL TWIN SYNC · 60 FPS TELEMETRY"}
          </span>
          <span className="text-slate-400 flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            <span>Power Draw: {emergencyStop ? "0.0 kW" : "412.6 kW"}</span>
          </span>
        </div>

        <div className="relative rounded-xl border border-slate-800 bg-[linear-gradient(rgba(56,189,248,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(56,189,248,0.05)_1px,transparent_1px)] bg-[size:24px_24px] p-6">
          {/* Animated Conveyor Belt */}
          <div className="mb-6">
            <div className="text-[11px] font-mono text-slate-400 mb-1.5">MAIN ASSEMBLY CONVEYOR · LINE-A</div>
            <div className="h-4 w-full rounded-full bg-slate-900 border border-slate-700 overflow-hidden relative">
              <div
                className={`h-full w-full bg-[repeating-linear-gradient(90deg,rgba(56,189,248,0.35)_0px,rgba(56,189,248,0.35)_16px,transparent_16px,transparent_32px)] ${
                  emergencyStop ? "" : "animate-pulse"
                }`}
              />
            </div>
          </div>

          {/* Machine Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayMachines.map((m) => {
              const isCrit = emergencyStop || m.status === "Critical";
              const isWarn = !emergencyStop && m.status === "Warning";
              const borderClass = isCrit
                ? "border-red-500/60 bg-red-950/20"
                : isWarn
                ? "border-amber-500/60 bg-amber-950/20"
                : "border-emerald-500/40 bg-emerald-950/10";

              return (
                <div key={m.id} className={`rounded-xl border p-4 space-y-2 transition-all ${borderClass}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-white">{m.machine_code}</span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isCrit ? "bg-red-500 animate-ping" : isWarn ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                    />
                  </div>
                  <div className="text-xs text-slate-300 truncate">{m.name}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      {m.temperature}°C
                    </span>
                    <span>Health: {emergencyStop ? "0%" : `${m.health_score}%`}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {emergencyStop && (
            <div className="mt-5 rounded-lg border border-red-500/50 bg-red-500/15 px-4 py-3 flex items-center gap-2 text-xs text-red-300">
              <AlertOctagon className="h-4 w-4 shrink-0" />
              <span>Emergency shutdown engaged. All robotic cells and conveyors safely de-energized.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
