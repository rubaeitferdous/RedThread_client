"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";
import type { DonationRequest } from "@/lib/donation-request";

export function DonateRequestDetail({ id, donorName, donorEmail }: { id: string; donorName: string; donorEmail: string }) {
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState("");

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

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [id]);

  async function confirmDonation() {
    setBusy(true);
    setMessage("");
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/${id}/donate`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = (await response.json()) as DonationRequest & { message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not confirm the donation.");
      setRequest(payload);
      setModalOpen(false);
      setMessage("Donation confirmed. The request is now in progress.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not confirm the donation.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="table-state">Loading request details…</div>;
  if (!request) return <div className="table-state">{message || "Donation request not found."}</div>;

  return (
    <section className="request-detail public-detail">
      <div className="request-detail-heading">
        <div><p className="eyebrow">Donation request</p><h1>{request.recipientName}</h1></div>
        <span className={`status-chip ${request.donationStatus}`}>{request.donationStatus}</span>
      </div>
      {message && <p className="profile-message" role="status">{message}</p>}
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
        <Link className="button button-quiet" href="/donation-requests">Back to requests</Link>
        {request.donationStatus === "pending" && <button className="button" type="button" onClick={() => setModalOpen(true)}>Donate</button>}
      </div>
      {modalOpen && (
        <div className="donate-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <section className="donate-modal" role="dialog" aria-modal="true" aria-labelledby="donate-title">
            <p className="eyebrow">Confirm donation</p>
            <h2 id="donate-title">Offer to donate for {request.recipientName}</h2>
            <label>Donor name<input disabled value={donorName} /></label>
            <label>Donor email<input disabled value={donorEmail} /></label>
            <div className="donate-modal-actions">
              <button className="button button-quiet" type="button" disabled={busy} onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="button" type="button" disabled={busy} onClick={() => void confirmDonation()}>{busy ? "Confirming…" : "Confirm donation"}</button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
