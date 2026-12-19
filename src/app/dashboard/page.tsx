import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DonationRequestTable } from "@/components/donation-request-table";
import { DashboardStats } from "@/components/dashboard-stats";
import { DashboardCharts } from "@/components/dashboard-charts";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard");

  return (
    <section className="dashboard-welcome">
      <p className="eyebrow">Your Red Thread</p>
      <h1>Welcome, {session.user.name}</h1>
      <p className="muted">Manage your profile and community activity from the dashboard.</p>
      <div className="profile-summary">
        <span className="blood-badge">{session.user.bloodGroup}</span>
        <div>
          <b>{session.user.name}</b>
          <span>{session.user.email} · {session.user.district}, {session.user.upazila}</span>
        </div>
        <span className="role-pill">{session.user.role}</span>
      </div>
      {(session.user.role === "donor" || session.user.role === "admin") && (
        <DonationRequestTable endpoint="/donation-requests/recent" title="Recent donation requests" />
      )}
      {(session.user.role === "admin" || session.user.role === "volunteer") && <DashboardStats />}
      {(session.user.role === "admin" || session.user.role === "volunteer") && <DashboardCharts />}
    </section>
  );
}
