"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getApiToken } from "@/lib/api";

type Fund = {
  name: string;
  email: string;
  amount: number;
  transactionId: string;
  fundingDate: string;
};

export function FundingPage() {
  const searchParams = useSearchParams();
  const [funds, setFunds] = useState<Fund[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [amount, setAmount] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load(nextPage = page) {
    setLoading(true);
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/funds?page=${nextPage}&limit=10`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = (await response.json()) as { items: Fund[]; pages: number; message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not load funding history.");
      setFunds(payload.items);
      setPages(payload.pages);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load funding history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (!searchParams.get("success") || !sessionId) return;
    async function verify() {
      try {
        const token = await getApiToken();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/funds/record`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ sessionId }),
        });
        const payload = (await response.json()) as { message?: string; amount?: number };
        if (!response.ok) throw new Error(payload.message || "Could not verify funding.");
        setMessage(`Thank you! Your funding of $${payload.amount ?? 0} was recorded.`);
        await load();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not verify funding.");
      }
    }
    void verify();
  }, [searchParams]);

  async function giveFund() {
    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount < 1 || parsedAmount > 100000) {
      setMessage("Enter a whole amount from 1 to 100000 USD.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/funds/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ amount: parsedAmount }),
      });
      const payload = (await response.json()) as { url?: string; message?: string };
      if (!response.ok || !payload.url) throw new Error(payload.message || "Could not start Stripe checkout.");
      window.location.assign(payload.url);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not start funding.");
      setBusy(false);
    }
  }

  return (
    <section className="profile-page funding-page">
      <Link className="button button-small button-quiet funding-back" href="/dashboard">← Back to dashboard</Link>
      <div className="profile-page-heading">
        <div><p className="eyebrow">Community support</p><h1>Funding</h1></div>
        <button className="button button-small" type="button" onClick={() => { setMessage(""); setModalOpen(true); }}>Give fund</button>
      </div>
      {searchParams.get("canceled") && <p className="profile-message" role="status">Stripe checkout was canceled.</p>}
      {message && <p className="profile-message" role="status">{message}</p>}
      {loading ? <div className="table-state">Loading funding history…</div> : !funds.length ? (
        <div className="table-state">No funding records yet.</div>
      ) : (
        <div className="table-wrap"><table className="request-table">
          <thead><tr><th>Supporter</th><th>Amount</th><th>Funding date</th><th>Transaction</th></tr></thead>
          <tbody>{funds.map((fund) => (
            <tr key={fund.transactionId}><td><b>{fund.name}</b><small>{fund.email}</small></td><td>${fund.amount}</td><td>{new Date(fund.fundingDate).toLocaleDateString()}</td><td><code>{fund.transactionId}</code></td></tr>
          ))}</tbody>
        </table></div>
      )}
      {pages > 1 && <div className="pagination"><button type="button" disabled={page <= 1} onClick={() => { const next = page - 1; setPage(next); void load(next); }}>Previous</button><span>Page {page} of {pages}</span><button type="button" disabled={page >= pages} onClick={() => { const next = page + 1; setPage(next); void load(next); }}>Next</button></div>}
      {modalOpen && (
        <div className="donate-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <section className="donate-modal" role="dialog" aria-modal="true" aria-labelledby="fund-title">
            <p className="eyebrow">Secure Stripe payment</p>
            <h2 id="fund-title">Give a fund</h2>
            <label>Amount (USD)<input type="number" min="1" max="100000" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} /></label>
            {message && <p className="profile-message" role="alert">{message}</p>}
            <div className="donate-modal-actions"><button className="button button-quiet" type="button" disabled={busy} onClick={() => setModalOpen(false)}>Cancel</button><button className="button" type="button" disabled={busy} onClick={() => void giveFund()}>{busy ? "Opening Stripe…" : "Continue to payment"}</button></div>
          </section>
        </div>
      )}
    </section>
  );
}
