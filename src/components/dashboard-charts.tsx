"use client";

import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";

type Period = "daily" | "weekly" | "monthly";
type ActivityPoint = { period: string; count: number };
type Stats = {
  totalFunding: number;
  totalRequests: number;
  requestStatuses: { pending: number; inprogress: number; done: number; canceled: number };
};
type RequestActivity = Record<Period, ActivityPoint[]>;

export function DashboardCharts() {
  const [stats, setStats] = useState<Stats>({ totalFunding: 0, totalRequests: 0, requestStatuses: { pending: 0, inprogress: 0, done: 0, canceled: 0 } });
  const [activity, setActivity] = useState<RequestActivity>({ daily: [], weekly: [], monthly: [] });
  const [period, setPeriod] = useState<Period>("daily");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const token = await getApiToken();
        const headers = { Authorization: `Bearer ${token}` };
        const [statsResponse, activityResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/stats`, { cache: "no-store", headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/stats/request-activity`, { cache: "no-store", headers }),
        ]);
        const statsPayload = (await statsResponse.json()) as Stats & { message?: string };
        const activityPayload = (await activityResponse.json()) as RequestActivity & { message?: string };
        if (!statsResponse.ok) throw new Error(statsPayload.message || "Could not load chart statistics.");
        if (!activityResponse.ok) throw new Error(activityPayload.message || "Could not load request activity.");
        setStats(statsPayload);
        setActivity(activityPayload);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load charts.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  if (loading) return <div className="table-state">Loading charts…</div>;
  if (message) return <p className="profile-message" role="alert">{message}</p>;

  const entries = [
    { label: "Pending", value: stats.requestStatuses.pending, color: "#c9a46a" },
    { label: "In progress", value: stats.requestStatuses.inprogress, color: "#4d78a9" },
    { label: "Done", value: stats.requestStatuses.done, color: "#6f9f78" },
    { label: "Canceled", value: stats.requestStatuses.canceled, color: "#c83d4d" },
  ];
  const max = Math.max(1, ...entries.map((entry) => entry.value));
  const total = stats.totalRequests;
  let offset = 0;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const activityEntries = activity[period];
  const activityMax = Math.max(1, ...activityEntries.map((entry) => entry.count));
  const activityTitle = period === "daily" ? "Last 7 days" : period === "weekly" ? "Last 8 weeks" : "Last 12 months";
  const formatPeriod = (value: string) => {
    const date = new Date(`${value}T00:00:00Z`);
    if (period === "monthly") return new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(date);
    const formatted = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
    return period === "weekly" ? `Week of ${formatted}` : formatted;
  };

  return (
    <section className="dashboard-chart-grid" aria-label="Donation and funding charts">
      <article className="dashboard-chart-card reveal-card">
        <div><p className="eyebrow">Request status</p><h2>Donation flow</h2></div>
        <div className="bar-chart" role="img" aria-label="Bar chart of donation request statuses">
          {entries.map((entry) => (
            <div className="bar-row" key={entry.label}><span>{entry.label}</span><div><i style={{ width: `${(entry.value / max) * 100}%`, background: entry.color }} /></div><b>{entry.value}</b></div>
          ))}
        </div>
      </article>
      <article className="dashboard-chart-card reveal-card">
        <div><p className="eyebrow">Distribution</p><h2>Request mix</h2></div>
        <div className="donut-chart-wrap">
          <svg viewBox="0 0 120 120" role="img" aria-label="Donut chart of donation status distribution">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="#f1e7df" strokeWidth="16" />
            {entries.map((entry) => {
              const length = total ? (entry.value / total) * circumference : 0;
              const dashOffset = -offset;
              offset += length;
              return <circle key={entry.label} cx="60" cy="60" r={radius} fill="none" stroke={entry.color} strokeWidth="16" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={dashOffset} transform="rotate(-90 60 60)" />;
            })}
          </svg>
          <div><strong>{total}</strong><span>requests</span></div>
        </div>
        <p className="funding-chart-total">Funding recorded <b>${stats.totalFunding}</b></p>
      </article>
      <article className="dashboard-chart-card reveal-card dashboard-activity-card">
        <div className="activity-heading"><div><p className="eyebrow">Request activity</p><h2>{activityTitle}</h2></div><div className="activity-period-switch" role="group" aria-label="Request chart time period">{(["daily", "weekly", "monthly"] as const).map((value) => <button key={value} type="button" aria-pressed={period === value} className={period === value ? "active" : ""} onClick={() => setPeriod(value)}>{value}</button>)}</div></div>
        <div className="bar-chart activity-bar-chart" role="img" aria-label={`${activityTitle} donation requests created`}>
          {activityEntries.map((entry) => <div className="bar-row activity-bar-row" key={entry.period}><span>{formatPeriod(entry.period)}</span><div><i style={{ width: `${(entry.count / activityMax) * 100}%`, background: "#c83d4d" }} /></div><b>{entry.count}</b></div>)}
        </div>
      </article>
    </section>
  );
}
