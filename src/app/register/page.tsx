import { RegisterForm } from "@/components/register-form";
import { SiteBrand } from "@/components/site-brand";

export default function RegisterPage() {
  return <main className="auth-page"><div className="auth-panel auth-panel-wide"><SiteBrand /><p className="eyebrow">Join the community</p><h1>Become a donor</h1><p className="muted">A few details help people find the right donor, close to home.</p><RegisterForm /></div></main>;
}
