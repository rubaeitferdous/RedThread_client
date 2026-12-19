"use client";

import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";

type RequestRow = { donationStatus: "pending" | "inprogress" | "done" | "canceled" };

export function DashboardCharts() {
  const [counts, setCounts] = useState({ pending: 0, inprogress: 0, done: 0, canceled: 0 });
  const [funding, setFunding] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const token = await getApiToken();
        const headers = { Authorization: `Bearer ${token}` };
        const [statsResponse, requestsResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/stats`, { cache: "no-store", headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/all?limit=50`, { cache: "no-store", headers }),
        ]);
        const stats = (await statsResponse.json()) as { totalFunding: number; message?: string };
        const requests = (await requestsResponse.json()) as { items: RequestRow[]; message?: string };
        if (!statsResponse.ok) throw new Error(stats.message || "Could not load chart statistics.");
        if (!requestsResponse.ok) throw new Error(requests.message || "Could not load chart requests.");
        setFunding(stats.totalFunding);
        const next = { pending: 0, inprogress: 0, done: 0, canceled: 0 };
        requests.items.forEach((item) => { next[item.donationStatus] += 1; });
        setCounts(next);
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
    { label: "Pending", value: counts.pending, color: "#c9a46a" },
    { label: "In progress", value: counts.inprogress, color: "#4d78a9" },
    { label: "Done", value: counts.done, color: "#6f9f78" },
    { label: "Canceled", value: counts.canceled, color: "#c83d4d" },
  ];
  const max = Math.max(1, ...entries.map((entry) => entry.value));
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  let offset = 0;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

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
        <p className="funding-chart-total">Funding recorded <b>৳{funding}</b></p>
      </article>
    </section>
  );
}
