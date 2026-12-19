"use client";

import { useEffect, useState } from "react";
import { getApiToken } from "@/lib/api";

type UserRow = {
  _id: string;
  email: string;
  name: string;
  avatar: string;
  role: "donor" | "volunteer" | "admin";
  status: "active" | "blocked";
};

export function AllUsersManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [status, setStatus] = useState<"all" | "active" | "blocked">("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load(nextPage = page, nextStatus = status) {
    setLoading(true);
    setMessage("");
    try {
      const token = await getApiToken();
      const params = new URLSearchParams({ page: String(nextPage), limit: "10" });
      if (nextStatus !== "all") params.set("status", nextStatus);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users?${params}`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = (await response.json()) as { items: UserRow[]; pages: number; message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not load users.");
      setUsers(payload.items);
      setPages(payload.pages);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function updateUser(id: string, field: "status" | "role", value: "active" | "blocked" | "donor" | "volunteer" | "admin") {
    try {
      const token = await getApiToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}/${field}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(field === "status" ? { status: value } : { role: value }),
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Could not update user.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update user.");
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-page-heading"><div><p className="eyebrow">Administration</p><h1>All users</h1></div></div>
      <div className="request-filter"><label>Status<select value={status} onChange={(event) => {
        const next = event.target.value as "all" | "active" | "blocked";
        setStatus(next); setPage(1); void load(1, next);
      }}><option value="all">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option></select></label></div>
      {message && <p className="profile-message" role="alert">{message}</p>}
      {loading ? <div className="table-state">Loading users…</div> : (
        <div className="table-wrap"><table className="request-table">
          <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{users.map((user) => (
            <tr key={user._id}>
              <td><div className="user-table-person">{user.avatar && <img src={user.avatar} alt="" />}<b>{user.name}</b></div></td>
              <td>{user.email}</td>
              <td><select className="table-select" value={user.role} onChange={(event) => void updateUser(user._id, "role", event.target.value as "donor" | "volunteer" | "admin")}><option value="donor">Donor</option><option value="volunteer">Volunteer</option><option value="admin">Admin</option></select></td>
              <td><span className={`status-chip ${user.status}`}>{user.status}</span></td>
              <td><div className="table-actions">
                {user.status === "active"
                  ? <button type="button" className="danger" onClick={() => void updateUser(user._id, "status", "blocked")}>Block</button>
                  : <button type="button" onClick={() => void updateUser(user._id, "status", "active")}>Unblock</button>}
                <button type="button" onClick={() => void updateUser(user._id, "role", "volunteer")}>Make volunteer</button>
                <button type="button" onClick={() => void updateUser(user._id, "role", "admin")}>Make admin</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      {pages > 1 && <div className="pagination"><button type="button" disabled={page <= 1} onClick={() => { const next = page - 1; setPage(next); void load(next); }}>Previous</button><span>Page {page} of {pages}</span><button type="button" disabled={page >= pages} onClick={() => { const next = page + 1; setPage(next); void load(next); }}>Next</button></div>}
    </section>
  );
}
