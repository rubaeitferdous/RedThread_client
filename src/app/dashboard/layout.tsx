import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthGate } from "@/components/auth-gate";
import { DashboardShell } from "@/components/dashboard-shell";
import { auth } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard");
  if (!session.user.bloodGroup || !session.user.district || !session.user.upazila) redirect("/complete-profile?next=%2Fdashboard");

  const role = session.user.role as "donor" | "volunteer" | "admin";
  return (
    <AuthGate>
      <DashboardShell
        user={{
          name: session.user.name,
          email: session.user.email,
          avatar: session.user.avatar || session.user.image || "",
          role,
        }}
      >
        {children}
      </DashboardShell>
    </AuthGate>
  );
}
