import React, { useEffect, useState } from "react";
import { Building2, ImageIcon, TrendingUp, AlertTriangle, Gauge, Bell } from "lucide-react";
import api from "../lib/api.js";
import StatCard from "../components/StatCard.jsx";

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get("/dashboard/summary").then((res) => setSummary(res.data));
    api.get("/notifications").then((res) => setNotifications(res.data.slice(0, 5)));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <p className="font-mono text-xs text-steel-400 tracking-widest mb-1">
          OVERVIEW · ALL SITES
        </p>
        <h1 className="font-display text-2xl font-semibold">Site Dashboard</h1>
      </div>

      {!summary ? (
        <p className="text-steel-400 text-sm font-mono">Loading metrics…</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="TOTAL PROJECTS" value={summary.total_projects} icon={Building2} accent="steel" delay={0} />
          <StatCard label="ACTIVE PROJECTS" value={summary.active_projects} icon={Gauge} accent="steel" delay={0.05} />
          <StatCard label="COMPLETED" value={summary.completed_projects} icon={TrendingUp} accent="safety" delay={0.1} />
          <StatCard label="DELAYED" value={summary.delayed_projects} icon={AlertTriangle} accent="red" delay={0.15} />
          <StatCard label="IMAGES UPLOADED" value={summary.images_uploaded} icon={ImageIcon} accent="steel" delay={0.2} />
          <StatCard label="AVG PROGRESS" value={summary.current_avg_progress_pct} suffix="%" icon={Gauge} accent="safety" delay={0.25} />
          <StatCard label="AI CONFIDENCE" value={summary.ai_accuracy_proxy_pct} suffix="%" icon={TrendingUp} accent="safety" delay={0.3} />
          <StatCard label="NOTIFICATIONS" value={notifications.length} icon={Bell} accent="steel" delay={0.35} />
        </div>
      )}

      <div className="glass-card p-6">
        <p className="font-mono text-xs text-steel-400 tracking-widest mb-4">
          RECENT NOTIFICATIONS
        </p>
        {notifications.length === 0 ? (
          <p className="text-sm text-concrete-300">
            Nothing to flag right now — all sites reporting on schedule.
          </p>
        ) : (
          <ul className="space-y-3">
            {notifications.map((n) => (
              <li
                key={n.notification_id}
                className="flex items-start gap-3 text-sm border-b border-blueprint-line/30 pb-3 last:border-0 last:pb-0"
              >
                <span
                  className={`mt-0.5 shrink-0 px-2 py-0.5 rounded text-[10px] font-mono border ${
                    n.type === "DELAY"
                      ? "text-red-400 border-red-500/30 bg-red-500/10"
                      : "text-steel-400 border-steel-500/30 bg-steel-500/10"
                  }`}
                >
                  {n.type}
                </span>
                <span className="text-concrete-100">{n.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
