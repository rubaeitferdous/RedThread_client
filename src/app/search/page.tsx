import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { DonorSearch } from "@/components/donor-search";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function SearchPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  return (
    <main className="public-page">
      <header className="public-header wrap">
        <SiteBrand />
        <nav><Link href="/donation-requests">Requests</Link>{session ? <Link href="/dashboard">Dashboard</Link> : <Link href="/login">Log in</Link>}<ThemeToggle /></nav>
      </header>
      <div className="public-request-page wrap"><DonorSearch /></div>
    </main>
  );
}
