import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../lib/api";

export function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [department, setDepartment] = useState(user?.department || "");
  const [savedMsg, setSavedMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg("");
    const res = await api.put("/auth/me", { full_name: fullName, department });
    updateUser(res.data);
    setSavedMsg("Profile settings saved successfully.");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System & Profile Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your profile, appearance theme, and notification preferences
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-sm"
      >
        <h2 className="text-sm font-semibold">User Profile</h2>
        {savedMsg && (
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-500">
            {savedMsg}
          </div>
        )}
        <div>
          <label className="block text-xs font-medium mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Department</label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
        >
          Save Profile
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 shadow-sm">
        <h2 className="text-sm font-semibold">Appearance</h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              theme === "dark"
                ? "bg-blue-600 text-white border-blue-600"
                : "border-slate-200 dark:border-slate-700"
            }`}
          >
            Dark Mode
          </button>
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              theme === "light"
                ? "bg-blue-600 text-white border-blue-600"
                : "border-slate-200 dark:border-slate-700"
            }`}
          >
            Light Mode
          </button>
        </div>
      </div>
    </div>
  );
}
