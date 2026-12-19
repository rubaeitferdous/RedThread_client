import Link from "next/link";
import { DonorSearch } from "@/components/donor-search";

export default function SearchPage() {
  return (
    <main className="public-page">
      <header className="public-header wrap">
        <Link className="brand" href="/"><span className="brand-mark">↗</span> Red <b>Thread</b></Link>
        <nav><Link href="/donation-requests">Requests</Link><Link href="/login">Log in</Link></nav>
      </header>
      <div className="public-request-page wrap"><DonorSearch /></div>
    </main>
  );
}
