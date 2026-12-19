"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";
import type { DonationRequest, DonationStatus } from "@/lib/donation-request";

type Props = {
  endpoint: "/donation-requests/recent" | "/donation-requests/my" | "/donation-requests/all";
  paginated?: boolean;
  title?: string;
  role?: "donor" | "volunteer" | "admin";
};

export function DonationRequestTable({ endpoint, paginated = false, title, role = "donor" }: Props) {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [status, setStatus] = useState<"all" | DonationStatus>("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load(nextPage = page, nextStatus = status) {
    setLoading(true);
    setMessage("");
    try {
      const token = await getApiToken();
      const params = new URLSearchParams();
      if (paginated) {
        params.set("page", String(nextPage));
        params.set("limit", "10");
        if (nextStatus !== "all") params.set("status", nextStatus);
      }
      const query = params.size ? `?${params.toString()}` : "";
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}${query}`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = (await response.json()) as DonationRequest[] | { items: DonationRequest[]; pages: number };
      if (!response.ok) throw new Error((payload as { message?: string }).message || "Could not load donation requests.");
      if (Array.isArray(payload)) setRequests(payload);
      else {
        setRequests(payload.items);
        setPages(payload.pages);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load donation requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [endpoint, paginated]);

  async function changeStatus(request: DonationRequest, donationStatus: DonationStatus) {
    if (!window.confirm(`Mark this donation request as ${donationStatus}?`)) return;
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/${request._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ donationStatus }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { message?: string };
        throw new Error(payload.message || "Could not update status.");
      }
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update status.");
    }
  }

  async function deleteRequest(request: DonationRequest) {
    if (!window.confirm("Delete this donation request? This action cannot be undone.")) return;
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/${request._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { message?: string };
        throw new Error(payload.message || "Could not delete the donation request.");
      }
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete the donation request.");
    }
  }

  if (loading) return <div className="table-state">Loading donation requests…</div>;
  if (!requests.length && !paginated) return null;

  return (
    <section className="request-management">
      {title && <div className="request-section-heading"><div><p className="eyebrow">Blood requests</p><h2>{title}</h2></div>{role !== "volunteer" && <Link className="button button-small" href="/dashboard/create-donation-request">Create request</Link>}</div>}
      {paginated && (
        <div className="request-filter">
          <label>Status
            <select value={status} onChange={(event) => {
              const nextStatus = event.target.value as "all" | DonationStatus;
              setStatus(nextStatus);
              setPage(1);
              void load(1, nextStatus);
            }}>
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="inprogress">In progress</option>
              <option value="done">Done</option>
              <option value="canceled">Canceled</option>
            </select>
          </label>
        </div>
      )}
      {message && <p className="profile-message" role="alert">{message}</p>}
      {!requests.length ? (
        <div className="table-state">No donation requests found.</div>
      ) : (
        <div className="table-wrap"><table className="request-table">
          <thead><tr><th>Recipient</th><th>Location</th><th>Date</th><th>Time</th><th>Blood</th><th>Status</th><th>Donor</th><th>Actions</th></tr></thead>
          <tbody>{requests.map((request) => (
            <tr key={request._id}>
              <td><b>{request.recipientName}</b></td>
              <td>{request.recipientDistrict}, {request.recipientUpazila}</td>
              <td>{request.donationDate}</td>
              <td>{request.donationTime}</td>
              <td><span className="blood-badge table-blood">{request.bloodGroup}</span></td>
              <td><span className={`status-chip ${request.donationStatus}`}>{request.donationStatus}</span></td>
              <td>{request.donationStatus === "inprogress" ? <>{request.donorName || "—"}<small>{request.donorEmail || ""}</small></> : "—"}</td>
              <td><div className="table-actions">
                {role === "volunteer" ? (
                  <select aria-label={`Status for ${request.recipientName}`} value={request.donationStatus} onChange={(event) => void changeStatus(request, event.target.value as DonationStatus)}>
                    <option value="pending">Pending</option>
                    <option value="inprogress">In progress</option>
                    <option value="done">Done</option>
                    <option value="canceled">Canceled</option>
                  </select>
                ) : request.donationStatus === "inprogress" && <>
                  <button type="button" onClick={() => void changeStatus(request, "done")}>Done</button>
                  <button type="button" onClick={() => void changeStatus(request, "canceled")}>Cancel</button>
                </>}
                <Link href={`/dashboard/donation-requests/${request._id}`}>View</Link>
                {role !== "volunteer" && <Link href={`/dashboard/donation-requests/${request._id}/edit`}>Edit</Link>}
                {role !== "volunteer" && <button type="button" className="danger" onClick={() => void deleteRequest(request)}>Delete</button>}
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {paginated && pages > 1 && <div className="pagination">
        <button type="button" disabled={page <= 1} onClick={() => { const next = page - 1; setPage(next); void load(next); }}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => { const next = page + 1; setPage(next); void load(next); }}>Next</button>
      </div>}
    </section>
  );
}
