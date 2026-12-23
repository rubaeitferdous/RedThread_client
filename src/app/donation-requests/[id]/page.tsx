import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { DonateRequestDetail } from "@/components/donate-request-detail";

export default async function PrivateDonationRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/login?callbackURL=%2Fdonation-requests%2F${encodeURIComponent(id)}`);

  return (
    <main className="public-page">
      <header className="public-header wrap">
        <SiteBrand />
        <nav><Link href="/donation-requests">Requests</Link><Link href="/dashboard">Dashboard</Link><ThemeToggle /></nav>
      </header>
      <section className="public-detail-page wrap">
        <DonateRequestDetail id={id} donorName={session.user.name} donorEmail={session.user.email} />
      </section>
    </main>
  );
}
