import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, Layers, MapPin } from "lucide-react";
import api from "../lib/api";
import { StatusBadge } from "../components/ui/StatusBadge";

interface Machine {
  id: number;
  machine_code: string;
  name: string;
  location: string;
  status: string;
  health_score: number;
  temperature: number;
  vibration: number;
}

const AP_HUBS = [
  { key: "Visakhapatnam", alt: "Bay 1", title: "Visakhapatnam Steel & Heavy Hub", query: "Visakhapatnam,Andhra+Pradesh,India", zoom: 11 },
  { key: "Kakinada", alt: "Bay 4", title: "Kakinada Petro & Energy Unit", query: "Kakinada,Andhra+Pradesh,India", zoom: 11 },
  { key: "Rajahmundry", alt: "Bay 4", title: "Rajahmundry Paper & Agro Plant", query: "Rajahmundry,Andhra+Pradesh,India", zoom: 11 },
  { key: "Vijayawada", alt: "Bay 3", title: "Vijayawada Auto & Assembly Hub", query: "Vijayawada,Andhra+Pradesh,India", zoom: 11 },
  { key: "Amaravati", alt: "Bay 3", title: "Amaravati Smart Manufacturing Park", query: "Amaravati,Andhra+Pradesh,India", zoom: 11 },
  { key: "Guntur", alt: "Bay 3", title: "Guntur Textile & Processing Unit", query: "Guntur,Andhra+Pradesh,India", zoom: 11 },
  { key: "Nellore", alt: "Bay 2", title: "Nellore Industrial Corridor", query: "Nellore,Andhra+Pradesh,India", zoom: 11 },
  { key: "Tirupati", alt: "Cleanroom", title: "Tirupati Precision Cleanroom", query: "Tirupati,Andhra+Pradesh,India", zoom: 11 },
  { key: "Sri City", alt: "Bay 2", title: "Sri City SEZ Electronics", query: "Sri+City,Andhra+Pradesh,India", zoom: 12 },
  { key: "Kurnool", alt: "Bay 1", title: "Kurnool Solar & Mega Industrial Park", query: "Kurnool,Andhra+Pradesh,India", zoom: 11 },
  { key: "Anantapur", alt: "Bay 2", title: "Anantapur Automotive & EV Hub", query: "Anantapur,Andhra+Pradesh,India", zoom: 11 },
];

export function PlantMapPage() {
  const [selectedHub, setSelectedHub] = useState<string>("Visakhapatnam");
  const [mapType, setMapType] = useState<"m" | "k">("m"); // m = Roadmap, k = Satellite

  const { data: machines = [] } = useQuery<Machine[]>({
    queryKey: ["plant-map-machines"],
    queryFn: async () => (await api.get("/machines", { params: { limit: 100 } })).data,
    refetchInterval: 15000,
  });

  const getHubStats = (hubKey: string, altKey: string) => {
    const bayMachines = machines.filter(
      (m) =>
        m.location.toLowerCase().includes(hubKey.toLowerCase()) ||
        m.location.toLowerCase().includes(altKey.toLowerCase())
    );
    const avgHealth = bayMachines.length
      ? bayMachines.reduce((acc, m) => acc + m.health_score, 0) / bayMachines.length
      : 0;
    const criticalCount = bayMachines.filter((m) => m.status === "Critical").length;
    return { bayMachines, avgHealth, criticalCount };
  };

  const activeHubObj = AP_HUBS.find((h) => h.key === selectedHub) || AP_HUBS[0];
  const activeStats = getHubStats(activeHubObj.key, activeHubObj.alt);
  const mapUrl = `https://maps.google.com/maps?q=${activeHubObj.query}&t=${mapType}&z=${activeHubObj.zoom}&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <MapPin className="h-6 w-6 text-blue-500" />
            <span>Andhra Pradesh Plant Map (Google Maps)</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real interactive Google Maps view of Andhra Pradesh industrial hubs & live machine health
          </p>
        </div>

        <button
          onClick={() => setMapType((prev) => (prev === "m" ? "k" : "m"))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
        >
          <Layers className="h-4 w-4 text-blue-500" />
          <span>{mapType === "m" ? "Switch to Satellite" : "Switch to Roadmap"}</span>
        </button>
      </div>

      {/* Hub Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {AP_HUBS.map((hub) => {
          const { bayMachines, criticalCount } = getHubStats(hub.key, hub.alt);
          const isSelected = selectedHub === hub.key;
          return (
            <button
              key={hub.key}
              onClick={() => setSelectedHub(hub.key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-2 ${
                isSelected
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <span>{hub.key}</span>
              <span className="opacity-75">({bayMachines.length})</span>
              {criticalCount > 0 && (
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Real Google Maps Embed */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg bg-slate-900 h-[440px]">
        <iframe
          title={`Google Map - ${activeHubObj.key}`}
          src={mapUrl}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      {/* Selected Hub Telemetry */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <span>{activeHubObj.title}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {activeStats.bayMachines.length} active machines · Avg Health:{" "}
              {activeStats.avgHealth.toFixed(1)}% · Critical: {activeStats.criticalCount}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {activeStats.bayMachines.slice(0, 6).map((m) => (
            <div
              key={m.id}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1.5"
            >
              <div className="font-mono font-semibold text-blue-500">{m.machine_code}</div>
              <div className="text-slate-500 truncate">{m.name}</div>
              <div className="text-[11px] text-slate-400">
                {m.temperature}°C · {m.vibration} mm/s
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold">{m.health_score}%</span>
                <StatusBadge status={m.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
