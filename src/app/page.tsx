import { headers } from "next/headers";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";
import { SiteBrand } from "@/components/site-brand";
import { ThemeToggle } from "@/components/theme-toggle";

type PublicRequest = { _id: string; bloodGroup: string; recipientName: string; hospitalName: string; recipientDistrict: string; recipientUpazila: string; donationDate: string; donationTime: string };

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  let requests: PublicRequest[] = [];
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation-requests/public`, { cache: "no-store" });
    if (response.ok) requests = (await response.json()) as PublicRequest[];
  } catch {
    requests = [];
  }
  return (
    <main>
      <header className="site-header wrap">
        <SiteBrand priority />
        <nav aria-label="Main navigation"><Link href="/donation-requests">Blood requests</Link><a href="#how">How it works</a>{session ? <Link href="/funding">Funding</Link> : <Link href="/login">Log in</Link>}</nav>
        {session ? <div className="home-account-actions"><details className="home-user-menu"><summary aria-label={`Account menu for ${session.user.name}`}>{session.user.avatar || session.user.image ? <Image src={session.user.avatar || session.user.image || ""} alt="" width={36} height={36} unoptimized /> : <span>{session.user.name.charAt(0).toUpperCase()}</span>}</summary><div className="home-user-dropdown"><b>{session.user.name}</b><Link href="/dashboard">Dashboard</Link><SignOutButton /></div></details><ThemeToggle /></div> : <div className="home-account-actions"><ThemeToggle /><Link className="button button-small" href="/register">Become a donor <span>↗</span></Link></div>}
      </header>

      <section className="landing-hero wrap">
        <div className="hero-copy">
          <p className="eyebrow"><span className="pulse" /> A little connection. A lifetime of impact.</p>
          <h1>One thread can connect us to <em>life.</em></h1>
          <p className="intro">When someone needs blood, the right person can make all the difference. Red Thread brings people together quickly, thoughtfully, and with care.</p>
          <div className="actions"><a className="button" href="/register">Join as a donor <span>↗</span></a><a className="button button-quiet" href="/search">Search donors <span>→</span></a></div>
          <p className="fineprint">A community of donors across Bangladesh · Free to use</p>
        </div>
        <div className="hero-art">
          <Image className="hero-banner-image" src="/brand/hero-banner.svg" alt="A connected community of blood donors" fill priority sizes="(max-width: 800px) 100vw, 50vw" />
        </div>
      </section>

      <section className="stats wrap" aria-label="Our impact">
        {[ ["2,480+", "Community donors"], ["860", "Requests fulfilled"], ["64", "Districts connected"], ["8", "Blood groups" ] ].map(([value, label]) => <article className="stat" key={label}><strong>{value}</strong><span>{label}</span></article>)}
      </section>

      <section className="section wrap" id="requests">
        <div className="section-heading"><div><p className="eyebrow">Help someone today</p><h2>People are <em>waiting.</em></h2><p className="muted">A few of the latest requests from our community.</p></div><Link className="text-link" href="/donation-requests">View all requests <span>→</span></Link></div>
        {requests.length ? <div className="request-grid">{requests.slice(0, 3).map((request) => <article className="request-card" key={request._id}><div className="card-top"><span className="blood-badge">{request.bloodGroup}</span><span className="request-status"><span className="status-dot" aria-hidden="true" /><span className="status-label">Open request</span></span></div><h3>{request.recipientName}</h3><p className="muted">{request.hospitalName} · {request.recipientUpazila}, {request.recipientDistrict}</p><div className="card-bottom"><span>{request.donationDate} · {request.donationTime}</span><Link href={`/donation-requests/${request._id}`}>View details →</Link></div></article>)}</div> : <p className="table-state">There are no open requests right now.</p>}
      </section>

      <section className="section how wrap" id="how"><div className="section-heading"><div><p className="eyebrow">How it works</p><h2>Designed around <em>people.</em></h2></div></div><div className="steps">{[["01", "Request", "Share who needs blood, where and when."], ["02", "Connect", "Find donors by blood group and location."], ["03", "Donate", "Coordinate directly and follow progress."]].map(([number, title, body]) => <article className="step" key={number}><span>{number}</span><h3>{title}</h3><p className="muted">{body}</p></article>)}</div></section>

      <section className="section contact wrap" id="contact">
        <div className="section-heading"><div><p className="eyebrow">Contact us</p><h2>Talk to <em>Red Thread.</em></h2></div></div>
        <div className="contact-grid">
          <div className="contact-copy"><b>Need help or want to partner?</b><p className="muted">Call our community support line or send a message. We typically respond within one business day.</p><a className="contact-phone" href="tel:+8801700000000">+880 1700-000000</a></div>
          <form className="contact-form" action="mailto:hello@redthread.example" method="post" encType="text/plain">
            <label>Name<input required name="name" /></label>
            <label>Email<input required name="email" type="email" /></label>
            <label className="contact-message">Message<textarea required name="message" rows={4} /></label>
            <button className="button" type="submit">Send message</button>
          </form>
        </div>
      </section>

      <section className="callout wrap"><div><p className="eyebrow">A small act, a lasting impact</p><h2>Someone’s next chapter could <em>start with you.</em></h2><p>Join a thoughtful community ready to help.</p></div><Link className="button button-light" href="/register">Join Red Thread <span>↗</span></Link></section>

      <footer className="footer wrap"><SiteBrand className="brand brand-footer" /><span>Connecting donors with the people who need them.</span><nav><Link href="/donation-requests">Requests</Link><Link href="/search">Find donors</Link><a href="https://x.com" aria-label="Red Thread on X">X</a></nav><small>© {new Date().getFullYear()} Red Thread · Made with care in Bangladesh</small></footer>
    </main>
  );
}
