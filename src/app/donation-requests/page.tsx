import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { PublicDonationRequests } from "@/components/public-donation-requests";

export default async function PublicDonationRequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  return (
    <main className="public-page">
      <header className="public-header wrap">
        <Link className="brand" href="/"><span className="brand-mark">↗</span> Red <b>Thread</b></Link>
        <nav><Link href="/">Home</Link>{session ? <Link href="/dashboard">Dashboard</Link> : <Link href="/login">Log in</Link>}</nav>
      </header>
      <section className="public-request-page wrap">
        <div className="public-request-heading">
          <div><p className="eyebrow">Open requests</p><h1>People waiting for <em>help.</em></h1></div>
          <Link className="button" href="/register">Become a donor</Link>
        </div>
        <PublicDonationRequests />
      </section>
    </main>
  );
}
