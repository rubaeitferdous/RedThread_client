import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DonationRequestForm } from "@/components/donation-request-form";
import { auth } from "@/lib/auth";

export default async function CreateDonationRequestPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Fdashboard/create-donation-request");
  const role = session.user.role as "donor" | "volunteer" | "admin";
  if (role === "volunteer") redirect("/dashboard");

  return <DonationRequestForm mode="create" requesterName={session.user.name} requesterEmail={session.user.email} requesterStatus={session.user.status as "active" | "blocked"} />;
}
