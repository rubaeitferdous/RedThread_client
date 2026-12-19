import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard");

  return <AuthGate><main className="dashboard-shell"><header className="dashboard-top"><a className="brand" href="/"><span className="brand-mark">↗</span> Red <b>Thread</b></a><SignOutButton /></header><section className="dashboard-welcome"><p className="eyebrow">Your Red Thread</p><h1>Welcome, {session.user.name}</h1><p className="muted">Your donor account is ready. The next step is building your community dashboard.</p><div className="profile-summary"><span className="blood-badge">{session.user.bloodGroup}</span><div><b>{session.user.name}</b><span>{session.user.email} · {session.user.district}, {session.user.upazila}</span></div><span className="role-pill">{session.user.role}</span></div></section></main></AuthGate>;
}
