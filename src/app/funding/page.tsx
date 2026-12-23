import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { FundingPage } from "@/components/funding-page";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function FundingRoute() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?callbackURL=%2Ffunding");

  return (
    <main className="public-page">
      <header className="public-header wrap"><SiteBrand /><nav><Link href="/dashboard">Dashboard</Link><Link href="/donation-requests">Requests</Link><ThemeToggle /></nav></header>
      <div className="public-detail-page wrap"><Suspense fallback={<div className="table-state">Loading funding…</div>}><FundingPage /></Suspense></div>
    </main>
  );
}
