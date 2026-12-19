import { DonationRequestDetail } from "@/components/donation-request-detail";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DonationRequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/login?callbackURL=%2Fdashboard/donation-requests/${encodeURIComponent(id)}`);
  return <DonationRequestDetail id={id} role={session.user.role as "donor" | "volunteer" | "admin"} />;
}
