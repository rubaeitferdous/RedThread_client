"use client";

import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";
import type { DonationRequest } from "@/lib/donation-request";
import { DonationRequestForm } from "@/components/donation-request-form";

export function DonationRequestEditor({ id }: { id: string }) {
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

  if (loading) return <div className="table-state">Loading request…</div>;
  if (!request) return <div className="table-state">{message || "Donation request not found."}</div>;
  return <DonationRequestForm mode="edit" request={request} />;
}
