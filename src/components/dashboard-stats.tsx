"use client";

import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";

export function DashboardStats() {
  const [stats, setStats] = useState({ totalUsers: 0, totalFunding: 0, totalRequests: 0 });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const token = await getApiToken();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/stats`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = (await response.json()) as typeof stats & { message?: string };
        if (!response.ok) throw new Error(payload.message || "Could not load statistics.");
        setStats(payload);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load statistics.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  if (loading) return <div className="table-state">Loading platform statistics…</div>;
  if (message) return <p className="profile-message" role="alert">{message}</p>;

  return (
    <div className="dashboard-stats">
      <article><span>Community donors</span><strong>{stats.totalUsers}</strong></article>
      <article><span>Total funding</span><strong>${stats.totalFunding}</strong></article>
      <article><span>Blood requests</span><strong>{stats.totalRequests}</strong></article>
    </div>
  );
}
