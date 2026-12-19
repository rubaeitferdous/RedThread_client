import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DonationRequestTable } from "@/components/donation-request-table";
import { auth } from "@/lib/auth";

export default async function AllBloodDonationRequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard/all-blood-donation-request");
  const role = session.user.role as "donor" | "volunteer" | "admin";
  if (role !== "admin" && role !== "volunteer") redirect("/dashboard");
  return <DonationRequestTable endpoint="/donation-requests/all" paginated title="All blood donation requests" role={role} />;
}
