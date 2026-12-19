import Link from "next/link";
import { RegisterForm } from "@/components/register-form";

export default function RegisterPage() {
  return <main className="auth-page"><div className="auth-panel auth-panel-wide"><Link className="brand" href="/"><span className="brand-mark">↗</span> Red <b>Thread</b></Link><p className="eyebrow">Join the community</p><h1>Become a donor</h1><p className="muted">A few details help people find the right donor, close to home.</p><RegisterForm /></div></main>;
}
