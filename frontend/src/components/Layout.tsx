import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  BrainCircuit,
  CheckCircle2,
  Code2,
  Cpu,
  Factory,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Settings,
  Sun,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { cn } from "../lib/utils";
import { AiCopilot } from "./AiCopilot";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["Admin", "Manager", "Engineer", "Supervisor"] },
  { to: "/machines", label: "Machines", icon: Cpu, roles: ["Admin", "Engineer"] },
  { to: "/production", label: "Production", icon: Factory, roles: ["Admin", "Manager", "Supervisor"] },
  { to: "/maintenance", label: "Maintenance", icon: Wrench, roles: ["Admin", "Manager", "Engineer"] },
  { to: "/workforce", label: "Workforce", icon: Users, roles: ["Admin", "Manager", "Supervisor"] },
  { to: "/plant-map", label: "AP Plant Map", icon: MapPin, roles: ["Admin", "Manager", "Engineer", "Supervisor"] },
  { to: "/digital-twin", label: "Digital Twin", icon: Cpu, roles: ["Admin", "Manager", "Engineer", "Supervisor"] },
  { to: "/analytics", label: "Analytics", icon: BarChart3, roles: ["Admin", "Manager"] },
  { to: "/inventory", label: "Inventory", icon: Boxes, roles: ["Admin", "Manager", "Supervisor"] },
  { to: "/quality", label: "Quality", icon: CheckCircle2, roles: ["Admin", "Manager", "Engineer", "Supervisor"] },
  { to: "/predictions", label: "AI Engine", icon: BrainCircuit, roles: ["Admin", "Engineer"] },
  { to: "/alerts", label: "Alerts", icon: AlertTriangle, roles: ["Admin", "Manager", "Engineer", "Supervisor"] },
  { to: "/reports", label: "Reports", icon: FileText, roles: ["Admin", "Manager"] },
  { to: "/developer-tools", label: "Developer Tools", icon: Code2, roles: ["Admin"] },
  { to: "/settings", label: "Settings", icon: Settings, roles: ["Admin", "Manager", "Engineer", "Supervisor"] },
];

const roleWorkspaceLabel: Record<string, string> = {
  Admin: "Admin Console · Full Plant Control",
  Manager: "Manager Console · Operations & Reporting",
  Engineer: "Engineer Console · Reliability & AI",
  Supervisor: "Supervisor Console · Floor Shift Ops",
};

export function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [liveAlertCount, setLiveAlertCount] = useState(0);

  useEffect(() => {
    const wsUrl =
      window.location.hostname.endsWith("onrender.com") ||
      window.location.hostname.endsWith("vercel.app")
        ? "wss://pdews-ai.onrender.com/ws/alerts"
        : "ws://127.0.0.1:8000/ws/alerts";
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data.active_alerts)) {
          setLiveAlertCount(data.active_alerts.length);
        }
      } catch {
        // ignore malformed frames
      }
    };
    return () => ws.close();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">PDEWS AI</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Early Warning System
              </div>
            </div>
          </div>
          <button
            className="lg:hidden p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => !user?.role || item.roles.includes(user.role))
            .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-blue-600/20 text-blue-500 flex items-center justify-center font-bold text-sm">
              {user?.full_name?.charAt(0) || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">
                {user?.full_name || "Operator"}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user?.role} · {user?.department}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <BarChart3 className="h-4 w-4 text-emerald-500" />
              <span>{roleWorkspaceLabel[user?.role || ""] || "Plant Telemetry & Predictive AI Active"}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/alerts")}
              title="Live WebSocket Alerts"
              className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4 text-amber-500" />
              {liveAlertCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {liveAlertCount}
                </span>
              )}
            </button>
            <button
              onClick={toggleTheme}
              title="Toggle Theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <AiCopilot />
    </div>
  );
}
