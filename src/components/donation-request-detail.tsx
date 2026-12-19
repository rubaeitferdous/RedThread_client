"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getApiToken } from "@/lib/api";
import type { DonationRequest } from "@/lib/donation-request";

export function DonationRequestDetail({ id, role = "donor" }: { id: string; role?: "donor" | "volunteer" | "admin" }) {
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const token = await getApiToken();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/${id}`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${token}` },
        });
        const payload = (await response.json()) as DonationRequest & { message?: string };
        if (!response.ok) throw new Error(payload.message || "Could not load the donation request.");
        setRequest(payload);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load the donation request.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [id]);

  if (loading) return <div className="table-state">Loading request details…</div>;
  if (!request) return <div className="table-state">{message || "Donation request not found."}</div>;

  return (
    <section className="request-detail">
      <div className="request-detail-heading">
        <div><p className="eyebrow">Request details</p><h1>{request.recipientName}</h1></div>
        <span className={`status-chip ${request.donationStatus}`}>{request.donationStatus}</span>
      </div>
      <div className="detail-grid">
        <article><span>Blood group</span><b className="detail-blood">{request.bloodGroup}</b></article>
        <article><span>Donation date</span><b>{request.donationDate}</b></article>
        <article><span>Donation time</span><b>{request.donationTime}</b></article>
        <article><span>Recipient location</span><b>{request.recipientDistrict}, {request.recipientUpazila}</b></article>
        <article><span>Hospital</span><b>{request.hospitalName}</b></article>
        <article><span>Full address</span><b>{request.fullAddress}</b></article>
        <article className="detail-message"><span>Request message</span><p>{request.requestMessage}</p></article>
        <article><span>Requester</span><b>{request.requesterName}</b><small>{request.requesterEmail}</small></article>
        {request.donationStatus === "inprogress" && <article><span>Assigned donor</span><b>{request.donorName || "Not assigned"}</b><small>{request.donorEmail || ""}</small></article>}
      </div>
      <div className="request-detail-actions">
        <Link className="button button-quiet" href="/dashboard/my-donation-requests">Back</Link>
        {role !== "volunteer" && <Link className="button" href={`/dashboard/donation-requests/${id}/edit`}>Edit request</Link>}
      </div>
    </section>
  );
}
