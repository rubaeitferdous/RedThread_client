"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { DonationRequest } from "@/lib/donation-request";

export function PublicDonationRequests() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/public`, { cache: "no-store" });
        const payload = (await response.json()) as DonationRequest[] & { message?: string };
        if (!response.ok) throw new Error(payload.message || "Could not load donation requests.");
        setRequests(payload);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load donation requests.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  if (loading) return <div className="public-request-state">Loading open requests…</div>;
  if (message) return <div className="public-request-state" role="alert">{message}</div>;
  if (!requests.length) return <div className="public-request-state">No pending blood requests right now.</div>;

  return (
    <div className="public-request-grid">
      {requests.map((request) => (
        <article className="public-request-card" key={request._id}>
          <div className="public-request-card-top">
            <span className="blood-badge">{request.bloodGroup}</span>
            <span className="status-chip pending">Pending</span>
          </div>
          <h3>{request.recipientName}</h3>
          <p>{request.recipientDistrict}, {request.recipientUpazila}</p>
          <div className="public-request-meta"><span>{request.donationDate}</span><span>{request.donationTime}</span></div>
          <Link className="text-link" href={`/donation-requests/${request._id}`}>View details <span>→</span></Link>
        </article>
      ))}
    </div>
  );
}
