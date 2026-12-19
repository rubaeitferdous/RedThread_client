import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AllUsersManager } from "@/components/all-users-manager";
import { auth } from "@/lib/auth";

export default async function AllUsersPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard/all-users");
  if (session.user.role !== "admin") redirect("/dashboard");
  return <AllUsersManager />;
}
