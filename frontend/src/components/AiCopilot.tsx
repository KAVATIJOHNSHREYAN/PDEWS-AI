import { useState } from "react";
import { Bot, Send, Volume2, X } from "lucide-react";
import api from "../lib/api";

interface Msg {
  role: "user" | "assistant";
  text: string;
}

export function AiCopilot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState<"en" | "te">("en");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Hello! Ask me about critical machines, plant OEE, active alerts, or Andhra Pradesh hubs.",
    },
  ]);

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "te" ? "te-IN" : "en-IN";
      window.speechSynthesis.speak(u);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");

    try {
      const lower = q.toLowerCase();
      const summary = (await api.get("/dashboard/summary")).data;
      const k = summary.kpis;
      let reply = `Plant Health: ${k.avg_health_score}% | Efficiency: ${k.avg_efficiency_pct}% | Active Alerts: ${k.active_alerts} (${k.critical_alerts} critical).`;

      if (lower.includes("critical") || lower.includes("machine")) {
        reply = `There are ${k.critical_machines} critical machines and ${k.high_risk_predictions} high-risk AI predictions. Average machine health is ${k.avg_health_score}%.`;
      } else if (lower.includes("alert")) {
        reply = `Currently ${k.active_alerts} active alerts (${k.critical_alerts} critical). Check the Alerts tab or the top bell icon to acknowledge/resolve.`;
      } else if (lower.includes("oee") || lower.includes("efficiency") || lower.includes("production")) {
        reply = `Production efficiency is ${k.avg_efficiency_pct}% with ${k.total_production_units.toLocaleString()} units produced against a target of ${k.target_production_units.toLocaleString()}.`;
      } else if (lower.includes("inventory") || lower.includes("stock")) {
        reply = `There are ${k.low_stock_items} materials in Low Stock or Critical Shortage status.`;
      }
      if (lang === "te") {
        reply = `ప్లాంట్ ఆరోగ్యం: ${k.avg_health_score}% | సామర్థ్యం: ${k.avg_efficiency_pct}% | క్రియాశీల అలర్ట్‌లు: ${k.active_alerts} (${k.critical_alerts} క్లిష్టమైనవి).`;
      }
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
      speak(reply);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Unable to fetch live telemetry right now." },
      ]);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 bg-blue-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="h-4 w-4" />
              <span>AI Plant Copilot</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang((l) => (l === "en" ? "te" : "en"))}
                className="px-2 py-0.5 rounded bg-white/20 text-[10px] font-bold cursor-pointer"
                title="Switch English / Telugu"
              >
                {lang === "en" ? "EN" : "తెలుగు"}
              </button>
              <Volume2 className="h-3.5 w-3.5 opacity-80" />
              <button onClick={() => setOpen(false)} className="cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="p-3 h-64 overflow-y-auto space-y-2.5 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-lg max-w-[85%] ${
                  m.role === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="p-2 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about machines, OEE, alerts..."
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="h-12 w-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
          title="Open AI Plant Copilot"
        >
          <Bot className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
