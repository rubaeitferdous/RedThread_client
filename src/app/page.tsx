import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

const requests = [
  { group: "O−", title: "Urgent support for surgery", place: "Rajshahi Medical College Hospital", when: "Today · 9:00 AM" },
  { group: "B+", title: "A neighbour needs your help", place: "Dhaka Medical College Hospital", when: "Tomorrow · 11:30 AM" },
  { group: "A+", title: "Help a family stay hopeful", place: "Chattogram General Hospital", when: "21 December · 4:00 PM" },
];

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  return (
    <main>
      <header className="site-header wrap">
        <a className="brand" href="/" aria-label="Red Thread home"><span className="brand-mark">↗</span> Red <b>Thread</b></a>
        <nav aria-label="Main navigation"><a href="/donation-requests">Blood requests</a><a href="#how">How it works</a>{session ? <><a href="/funding">Funding</a><a href="/dashboard">Dashboard</a></> : <a href="/login">Log in</a>}</nav>
        {session ? <SignOutButton /> : <a className="button button-small" href="/register">Become a donor <span>↗</span></a>}
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <p className="eyebrow"><span className="pulse" /> A little connection. A lifetime of impact.</p>
          <h1>One thread can connect us to <em>life.</em></h1>
          <p className="intro">When someone needs blood, the right person can make all the difference. Red Thread brings people together quickly, thoughtfully, and with care.</p>
          <div className="actions"><a className="button" href="/register">Join as a donor <span>↗</span></a><a className="button button-quiet" href="/search">Search donors <span>→</span></a></div>
          <p className="fineprint">A community of donors across Bangladesh · Free to use</p>
        </div>
        <div className="hero-art" aria-label="An illustration of a connected community">
          <svg className="thread" viewBox="0 0 500 440" fill="none" aria-hidden="true"><path d="M-12 365C94 270 137 419 236 311S365 127 512 77" stroke="currentColor" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round"/><circle cx="236" cy="311" r="8" fill="currentColor"/><circle cx="365" cy="127" r="6" fill="currentColor"/></svg>
          <div className="orb"><span>R<span className="spark">✦</span></span><small>every drop<br/>carries hope</small></div>
          <div className="note note-top"><b>8 blood groups</b><span>One connected community</span></div>
          <div className="note note-bottom"><b>Be someone’s</b><span>reason to hope today.</span></div>
          <div className="art-dot dot-one" /><div className="art-dot dot-two" />
        </div>
      </section>

      <section className="stats wrap" aria-label="Our impact">
        {[ ["2,480+", "Community donors"], ["860", "Requests fulfilled"], ["64", "Districts connected"], ["8", "Blood groups" ] ].map(([value, label]) => <article className="stat" key={label}><strong>{value}</strong><span>{label}</span></article>)}
      </section>

      <section className="section wrap" id="requests">
        <div className="section-heading"><div><p className="eyebrow">Help someone today</p><h2>People are <em>waiting.</em></h2><p className="muted">A few of the latest requests from our community.</p></div><a className="text-link" href="/donation-requests">View all requests <span>→</span></a></div>
        <div className="request-grid">{requests.map((request) => <article className="request-card" key={request.group + request.title}><div className="card-top"><span className="blood-badge">{request.group}</span><span className="status"><span /> Open request</span></div><h3>{request.title}</h3><p className="muted">{request.place}</p><div className="card-bottom"><span>{request.when}</span><a href="/donation-requests">View details →</a></div></article>)}</div>
      </section>

      <section className="section how wrap" id="how"><div className="section-heading"><div><p className="eyebrow">How it works</p><h2>Designed around <em>people.</em></h2></div></div><div className="steps">{[["01", "Request", "Share who needs blood, where and when."], ["02", "Connect", "Find donors by blood group and location."], ["03", "Donate", "Coordinate directly and follow progress."]].map(([number, title, body]) => <article className="step" key={number}><span>{number}</span><h3>{title}</h3><p className="muted">{body}</p></article>)}</div></section>

      <section className="callout wrap"><div><p className="eyebrow">A small act, a lasting impact</p><h2>Someone’s next chapter could <em>start with you.</em></h2><p>Join a thoughtful community ready to help.</p></div><a className="button button-light" href="/register">Join Red Thread <span>↗</span></a></section>

      <footer className="footer wrap"><a className="brand" href="/"><span className="brand-mark">↗</span> Red <b>Thread</b></a><span>Connecting donors with the people who need them.</span><nav><a href="/donation-requests">Requests</a><a href="/search">Find donors</a><a href="/login">Log in</a></nav><small>© {new Date().getFullYear()} Red Thread · Made with care in Bangladesh</small></footer>
    </main>
  );
}
